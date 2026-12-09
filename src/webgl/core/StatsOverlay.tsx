"use client";

import { useEffect, useState, type RefObject } from "react";
import { color } from "@/design/tokens";
import type { FrameStats } from "./FrameDriver";

/** `?stats`: tier, DPR, median frame time of the last 60 active frames, and whether the loop sleeps. */
export function StatsOverlay({ stats }: { stats: RefObject<FrameStats> }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const id = window.setInterval(() => {
      const s = stats.current;
      setText(
        `tier ${s.tier} | dpr ${s.dpr.toFixed(2)} | ${s.medianMs.toFixed(1)} ms | ${s.asleep ? "asleep" : "animating"}`,
      );
    }, 250);
    return () => window.clearInterval(id);
  }, [stats]);
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 8,
        right: 8,
        zIndex: 1000,
        padding: "4px 8px",
        font: "12px/1.4 ui-monospace, Menlo, monospace",
        color: color.pearl,
        background: color.graphite,
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
}
