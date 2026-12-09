"use client";

/* eslint-disable react-hooks/immutability -- R3F idiom: three.js objects from hooks are mutated imperatively */

import { Canvas, useThree } from "@react-three/fiber";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AgXToneMapping, Color, SRGBColorSpace } from "three";
import { useStore } from "zustand";
import { color } from "@/design/tokens";
import { experienceStore } from "@/state/store";
import { DEFAULT_SHOT, SHOTS, parseShotOverride } from "./camera/shots";
import { parseDebugFlags } from "./core/debugFlags";
import type { FrameStats } from "./core/FrameDriver";
import { StatsOverlay } from "./core/StatsOverlay";
import { TIERS, type TierId } from "./core/quality";
import { FieldScene } from "./field/FieldScene";

class WebglErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(error: Error): void {
    console.error("[bitfield] WebGL failed", error);
    experienceStore.getState().setWebgl("failed");
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/** Renderer setup that must happen before the first compile, plus context-loss handling. */
function RendererSetup({ onLost, onRestored }: { onLost: () => void; onRestored: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    gl.toneMapping = AgXToneMapping;
    gl.toneMappingExposure = 1;
    gl.outputColorSpace = SRGBColorSpace;
    scene.background = new Color(color.obsidian);
  }, [gl, scene]);
  useEffect(() => {
    const controller = new AbortController();
    const canvas = gl.domElement;
    canvas.addEventListener(
      "webglcontextlost",
      (event) => {
        event.preventDefault();
        onLost();
      },
      { signal: controller.signal },
    );
    canvas.addEventListener("webglcontextrestored", () => onRestored(), { signal: controller.signal });
    return () => controller.abort();
  }, [gl, onLost, onRestored]);
  return null;
}

export default function Experience({ initialTier }: { initialTier: TierId }) {
  const [tier, setTier] = useState<TierId>(initialTier);
  const [canvasKey, setCanvasKey] = useState(0);
  const status = useStore(experienceStore, (s) => s.webgl);
  const restores = useRef(0);
  const frozen = useRef(false);
  const flags = useMemo(() => parseDebugFlags(window.location.search), []);
  const shot = useMemo(() => SHOTS[parseShotOverride(window.location.search) ?? DEFAULT_SHOT], []);
  const initialDpr = useMemo(
    () => Math.min(window.devicePixelRatio || 1, TIERS[initialTier].dprCap),
    [initialTier],
  );
  const stats = useRef<FrameStats>({ tier: initialTier, dpr: initialDpr, medianMs: 0, asleep: true });
  useEffect(() => {
    stats.current.tier = tier;
  }, [stats, tier]);

  const onDropTier = useCallback(() => {
    setTier((t) => (t > 1 ? ((t - 1) as TierId) : t));
  }, []);
  const onLost = useCallback(() => experienceStore.getState().setWebgl("failed"), []);
  const onRestored = useCallback(() => {
    if (restores.current >= 1) return;
    restores.current++;
    experienceStore.getState().setWebgl("pending");
    setCanvasKey((k) => k + 1);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          visibility: status === "ready" ? "visible" : "hidden",
        }}
      >
        <WebglErrorBoundary>
          <Canvas
            key={canvasKey}
            frameloop="demand"
            dpr={initialDpr}
            flat
            gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
            camera={{ fov: shot.fov, near: 1, far: 5000, position: [0, 100, 100] }}
          >
            <RendererSetup onLost={onLost} onRestored={onRestored} />
            <FieldScene
              tier={tier}
              shot={shot}
              freeze={flags.freeze}
              noOpening={flags.noOpening}
              frozen={frozen}
              stats={stats}
              onDropTier={onDropTier}
            />
          </Canvas>
        </WebglErrorBoundary>
      </div>
      {flags.stats ? <StatsOverlay stats={stats} /> : null}
    </>
  );
}
