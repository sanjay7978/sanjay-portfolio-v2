"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, type RefObject } from "react";
import type { PerspectiveCamera } from "three";
import { experienceStore } from "@/state/store";
import { CameraController } from "./CameraController";
import type { Shot } from "./shots";

/** Keeps the camera fitted to the field and the DOM anchor; the frame driver calls update(). */
export function CameraRig({
  cols,
  rows,
  shot,
  controllerRef,
  frozen,
  shotRef,
}: {
  cols: number;
  rows: number;
  shot: Shot;
  controllerRef: RefObject<CameraController | null>;
  frozen: RefObject<boolean>;
  /** The shot to fit on resize or anchor moves; defaults to `shot`. The opening overrides it. */
  shotRef?: RefObject<Shot>;
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const controller = new CameraController(camera);
    controllerRef.current = controller;
    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [camera, controllerRef]);

  // Viewport, grid or shot changes: refit without moving the camera sideways. Resize snaps.
  useLayoutEffect(() => {
    controllerRef.current?.retarget({
      shot: shotRef?.current ?? shot,
      cols,
      rows,
      width: size.width,
      height: size.height,
      anchor: experienceStore.getState().anchors.heroFigure,
      snap: true,
    });
    invalidate();
  }, [camera, controllerRef, shotRef, cols, rows, shot, size.width, size.height, invalidate]);

  // The DOM figure moved: spring to the new fit.
  useEffect(() => {
    return experienceStore.subscribe((state, prev) => {
      if (state.anchors.heroFigure === prev.anchors.heroFigure || frozen.current) return;
      controllerRef.current?.retarget({
        shot: shotRef?.current ?? shot,
        cols,
        rows,
        width: size.width,
        height: size.height,
        anchor: state.anchors.heroFigure,
        snap: false,
      });
      invalidate();
    });
  }, [controllerRef, frozen, shotRef, shot, cols, rows, size.width, size.height, invalidate]);

  return null;
}
