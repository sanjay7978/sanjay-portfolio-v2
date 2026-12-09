"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { experienceStore } from "@/state/store";
import { detectCapabilities, resolveTier } from "./core/capabilities";
import type { TierId } from "./core/quality";

// The 3D bundle is only fetched once this renders, after first paint and an idle moment.
const Experience = dynamic(() => import("./Experience"), { ssr: false });

/** Decides whether to start 3D at all; renders nothing in Lite (tier 0). */
export function ExperienceMount() {
  const [tier, setTier] = useState<TierId | null>(null);

  useEffect(() => {
    const chosen = resolveTier(detectCapabilities(), window.location.search);
    if (chosen === 0) {
      experienceStore.getState().setWebgl("lite");
      return;
    }
    const start = () => setTier(chosen);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 300);
    return () => window.clearTimeout(id);
  }, []);

  return tier ? <Experience initialTier={tier} /> : null;
}
