"use client";

/* eslint-disable react-hooks/set-state-in-effect -- GPU resources are created in effects (strict-mode safe) and published through state */

import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { PerspectiveCamera } from "three";
import { CameraRig } from "../camera/CameraRig";
import { attachPointerActuator } from "./PointerActuator";
import { OpeningRunner } from "./OpeningRunner";
import { skipsOpening } from "./opening";
import type { CameraController } from "../camera/CameraController";
import type { Shot } from "../camera/shots";
import type { Vector3 } from "three";
import { FrameDriver, type FrameStats } from "../core/FrameDriver";
import { fieldSize, type TierId } from "../core/quality";
import { KEY_LIGHT_DIRECTION, createStudioLighting, type StudioLighting } from "../lighting/studioEnvironment";
import { duration, heatHalfLifeMs } from "@/design/motion";
import { experienceStore, type DigestSnapshot } from "@/state/store";
import { FieldSim, type WaveSchedule } from "./FieldSim";
import { PinField, type PinFieldHandle } from "./PinField";
import { Plinth } from "./Plinth";

const SHOW_PLINTH = false;
import { createDigestLayout, footprintCellsFor, renderDigest } from "./sources/digest";

export interface FieldSceneProps {
  tier: TierId;
  shot: Shot;
  freeze: boolean;
  noOpening: boolean;
  frozen: RefObject<boolean>;
  stats: RefObject<FrameStats>;
  onDropTier: () => void;
}

/** Builds the sim, the pins, the studio and the camera rig, shows the digest, and reports readiness. */
export function FieldScene({ tier, shot, freeze, noOpening, frozen, stats, onDropTier }: FieldSceneProps) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const portrait = size.width < size.height;
  const [cols, rows] = fieldSize(tier, portrait);

  const sim = useMemo(
    () => new FieldSim({ cols, rows, heatHalfLife: heatHalfLifeMs / 1000 }),
    [cols, rows],
  );
  const layout = useMemo(() => createDigestLayout(cols, rows), [cols, rows]);

  const handleRef = useRef<PinFieldHandle | null>(null);
  const controllerRef = useRef<CameraController | null>(null);
  const dirtyRef = useRef(false);
  const studioRef = useRef<StudioLighting | null>(null);
  const shotRef = useRef<Shot>(shot);
  const tickRef = useRef<((nowMs: number) => boolean) | null>(null);
  const runnerRef = useRef<OpeningRunner | null>(null);
  /** Decides, once WebGL is ready, between the opening and the final state. */
  const gateRef = useRef<(() => void) | null>(null);
  const fitRef = useRef<(s: Shot, snap: boolean) => void>(() => undefined);
  useEffect(() => {
    fitRef.current = (next, snap) => {
      shotRef.current = next;
      controllerRef.current?.retarget({
        shot: next,
        cols,
        rows,
        width: size.width,
        height: size.height,
        anchor: experienceStore.getState().anchors.heroFigure,
        snap,
      });
      invalidate();
    };
  });
  const readyOnce = useRef(false);
  const [parts, setParts] = useState({ env: false, pins: false });

  // Studio environment and lights.
  useEffect(() => {
    const studio = createStudioLighting(gl, scene);
    studioRef.current = studio;
    setParts((p) => ({ ...p, env: true }));
    return () => {
      studioRef.current = null;
      studio.dispose();
    };
  }, [gl, scene]);

  const onPinsBuilt = useCallback(() => setParts((p) => ({ ...p, pins: true })), []);

  // The digest in matter, and the opening that first brings it up.
  useEffect(() => {
    const buffer = new Float32Array(sim.count);
    let first = true;
    let lastVersion = -1;
    let logged = false;
    const reducedNow = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const currentBits = (): Uint8Array | null => experienceStore.getState().digest?.bits ?? null;
    const setLight = (direction: Vector3): void => {
      studioRef.current?.setKeyDirection(direction);
      handleRef.current?.setLightDirection(direction);
    };
    const runner = new OpeningRunner({
      sim,
      layout,
      finalShot: shot,
      getBits: currentBits,
      setShot: (next, snap) => fitRef.current(next, snap),
      setLight,
      markDirty: () => {
        dirtyRef.current = true;
      },
    });
    runnerRef.current = runner;
    let mode: "waiting" | "opening" | "live" =
      !readyOnce.current && !freeze && !noOpening && !reducedNow() ? "waiting" : "live";
    const skipListeners = new AbortController();

    const endOpening = (): void => {
      mode = "live";
      tickRef.current = null;
      skipListeners.abort();
    };
    const skip = (): void => {
      if (mode !== "opening") return;
      runner.finish();
      first = false;
      lastVersion = experienceStore.getState().digest?.version ?? -1;
      endOpening();
      handleRef.current?.upload();
      invalidate();
    };

    const apply = (digest: DigestSnapshot): void => {
      if (mode === "waiting" || (mode === "opening" && digest.version === 0)) return;
      if (mode === "opening") {
        skip();
        return;
      }
      if (digest.version === lastVersion && !first) return;
      lastVersion = digest.version;
      renderDigest(layout, digest.bits, buffer);
      if (first || reducedNow()) {
        sim.setTargets(buffer);
        sim.settle();
        first = false;
      } else {
        // Same origin and timing as the DOM readout: centre to edge in duration.wave.
        const schedule: WaveSchedule = {
          originX: layout.centerX,
          originY: layout.centerY,
          speed: layout.radiusCells / (duration.wave / 1000),
          jitter: 0.03,
        };
        sim.setTargets(buffer, schedule);
        sim.addHeat(footprintCellsFor(layout, digest.flipped), 1, schedule);
        if (process.env.NODE_ENV !== "production" && !logged) {
          logged = true;
          const before = gl.info.programs?.length ?? 0;
          window.setTimeout(() => {
            console.debug(`[bitfield] shader programs before/after first digest change: ${before}/${gl.info.programs?.length ?? 0}`);
          }, 1500);
        }
      }
      dirtyRef.current = true;
      invalidate();
    };

    gateRef.current = () => {
      if (mode !== "waiting") return;
      const digest = experienceStore.getState().digest;
      const skipIt = skipsOpening({
        reducedMotion: reducedNow(),
        freeze,
        noOpening,
        readyAtMs: performance.now(),
        digestVersion: digest?.version ?? 0,
      });
      if (skipIt) {
        mode = "opening"; // let skip() do the final-state work
        runner.begin();
        skip();
        return;
      }
      mode = "opening";
      runner.begin();
      handleRef.current?.upload();
      tickRef.current = (now) => {
        const playing = runner.tick(now);
        if (!playing && mode === "opening") endOpening();
        return playing;
      };
      const listen = { passive: true, signal: skipListeners.signal } as const;
      for (const type of ["keydown", "pointerdown", "wheel", "touchstart"] as const) {
        window.addEventListener(type, skip, listen);
      }
      document.addEventListener(
        "visibilitychange",
        () => {
          if (document.hidden) skip();
        },
        listen,
      );
      invalidate();
    };

    const current = experienceStore.getState().digest;
    if (current) apply(current);
    const unsubscribe = experienceStore.subscribe((state, prev) => {
      if (state.digest && state.digest !== prev.digest && !frozen.current) apply(state.digest);
    });
    return () => {
      unsubscribe();
      skipListeners.abort();
      if (mode === "opening") {
        // Torn down mid-opening (tier change): leave the lights and the shot at their final values.
        setLight(KEY_LIGHT_DIRECTION);
        shotRef.current = shot;
      }
      gateRef.current = null;
      tickRef.current = null;
      runnerRef.current = null;
    };
  }, [sim, layout, shot, gl, invalidate, frozen, freeze, noOpening]);

  // The pointer as actuator.
  useEffect(() => {
    return attachPointerActuator({
      sim,
      camera,
      centerX: layout.centerX,
      centerY: layout.centerY,
      reliefRadius: layout.radiusCells,
      blocked: () => frozen.current || (runnerRef.current?.active ?? false),
      invalidate,
    });
  }, [sim, layout, camera, frozen, invalidate]);

  // Readiness: compile every program, draw once, then tell the DOM. Nothing compiles afterwards.
  useEffect(() => {
    if (readyOnce.current || !parts.env || !parts.pins) return;
    let cancelled = false;
    (async () => {
      try {
        await gl.compileAsync(scene, camera);
        if (cancelled) return;
        gateRef.current?.();
        gl.render(scene, camera);
        readyOnce.current = true;
        experienceStore.getState().setWebgl("ready");
        invalidate();
      } catch (error) {
        console.error("[bitfield] shader compile failed", error);
        if (!cancelled) experienceStore.getState().setWebgl("failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [parts, gl, scene, camera, invalidate]);

  return (
    <>
      {/* The plinth is revealed in the closing Monolith shot (docs/VISION.md, Scene 7); the hero
          field dissolves into the dark instead. */}
      {SHOW_PLINTH && <Plinth cols={cols} rows={rows} />}
      <PinField sim={sim} tier={tier} lightDir={KEY_LIGHT_DIRECTION} handleRef={handleRef} onBuilt={onPinsBuilt} />
      <CameraRig cols={cols} rows={rows} shot={shot} controllerRef={controllerRef} frozen={frozen} shotRef={shotRef} />
      <FrameDriver
        sim={sim}
        tier={tier}
        handleRef={handleRef}
        controllerRef={controllerRef}
        dirtyRef={dirtyRef}
        frozen={frozen}
        freeze={freeze}
        stats={stats}
        onDropTier={onDropTier}
        tickRef={tickRef}
      />
    </>
  );
}
