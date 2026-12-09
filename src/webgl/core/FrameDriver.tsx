"use client";

/* eslint-disable react-hooks/immutability -- R3F idiom: three.js objects from hooks are mutated imperatively */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import type { CameraController } from "../camera/CameraController";
import type { FieldSim } from "../field/FieldSim";
import type { PinFieldHandle } from "../field/PinField";
import { createGovernor } from "./governor";
import { TIERS, type TierId } from "./quality";

export interface FrameStats {
  tier: TierId;
  dpr: number;
  medianMs: number;
  asleep: boolean;
}

const WINDOW = 60;
const MAX_SAMPLE_MS = 100;
const GRACE_MS = 3000;

/**
 * The one frame callback. Steps the simulation and the camera, uploads the height texture while
 * anything moved, and asks for another frame only while something is still moving. At rest the
 * loop sleeps. Feeds the governor with frame times from continuous animation only.
 */
export function FrameDriver({
  sim,
  tier,
  handleRef,
  controllerRef,
  dirtyRef,
  frozen,
  freeze,
  stats,
  onDropTier,
  tickRef,
}: {
  sim: FieldSim;
  tier: TierId;
  handleRef: RefObject<PinFieldHandle | null>;
  controllerRef: RefObject<CameraController | null>;
  /** Set by anything that changed the sim outside step() (a settle) so the texture is re-uploaded. */
  dirtyRef: RefObject<boolean>;
  frozen: RefObject<boolean>;
  freeze: boolean;
  stats: RefObject<FrameStats>;
  onDropTier: () => void;
  /** Runs before each step (the opening); returns true while it needs more frames. */
  tickRef?: RefObject<((nowMs: number) => boolean) | null>;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const setDpr = useThree((s) => s.setDpr);

  const governor = useMemo(() => {
    const cap = TIERS[tier].dprCap;
    const dpr = Math.min(stats.current.dpr || cap, cap);
    return createGovernor({ dpr, dprCap: cap });
  }, [tier, stats]);

  const state = useMemo(
    () => ({ prevAnimating: false, ring: new Float32Array(WINDOW), scratch: new Float32Array(WINDOW), head: 0, count: 0 }),
    [],
  );

  // No governor decisions during the first seconds after (re)building the field.
  useEffect(() => {
    governor.suspend();
    const id = window.setTimeout(() => governor.resume(), GRACE_MS);
    state.prevAnimating = false;
    state.count = 0;
    state.head = 0;
    setDpr(governor.dpr);
    stats.current.dpr = governor.dpr;
    return () => window.clearTimeout(id);
  }, [governor, setDpr, state, stats]);

  useFrame((_, delta) => {
    const scripted = tickRef?.current?.(performance.now()) ?? false;
    const wasAwake = sim.awake;
    sim.step(delta);
    const cameraMoving = controllerRef.current?.update(delta) ?? false;
    if (wasAwake || dirtyRef.current) {
      handleRef.current?.upload();
      dirtyRef.current = false;
    }
    const animating = sim.awake || cameraMoving || scripted;

    // Sample only continuous animation: not the first frame after sleep, not a stalled frame.
    const ms = delta * 1000;
    if (state.prevAnimating && ms <= MAX_SAMPLE_MS) {
      state.ring[state.head] = ms;
      state.head = (state.head + 1) % WINDOW;
      if (state.count < WINDOW) state.count++;
      const action = governor.sample(ms, performance.now());
      if (action.type === "setDpr") {
        setDpr(action.dpr);
        stats.current.dpr = action.dpr;
      } else if (action.type === "dropTier" && tier > 1) {
        onDropTier();
      }
      stats.current.medianMs = median(state);
    }
    state.prevAnimating = animating;
    stats.current.asleep = !animating;

    if (animating) invalidate();
    else if (freeze) frozen.current = true;
  });

  return null;
}

function median(s: { ring: Float32Array; scratch: Float32Array; count: number }): number {
  const n = s.count;
  if (n === 0) return 0;
  for (let i = 0; i < n; i++) s.scratch[i] = s.ring[i];
  s.scratch.subarray(0, n).sort();
  return s.scratch[n >> 1];
}
