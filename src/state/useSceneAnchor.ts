"use client";

import { useEffect, type RefObject } from "react";
import { experienceStore, type AnchorName } from "./store";

/**
 * Publishes an element's viewport rectangle to the store so the camera can frame the field
 * inside it. Updates on resize, scroll and layout changes, at most once per animation frame.
 */
export function useSceneAnchor(name: AnchorName, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = element.getBoundingClientRect();
      experienceStore.getState().setAnchor(name, { x: r.left, y: r.top, width: r.width, height: r.height });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const controller = new AbortController();
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    window.addEventListener("resize", schedule, { passive: true, signal: controller.signal });
    window.addEventListener("scroll", schedule, { passive: true, signal: controller.signal });
    measure();
    return () => {
      controller.abort();
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      experienceStore.getState().setAnchor(name, undefined);
    };
  }, [name, ref]);
}
