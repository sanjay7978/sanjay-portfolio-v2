import { Raycaster, Vector2, type PerspectiveCamera } from "three";
import { experienceStore } from "@/state/store";
import type { FieldSim } from "./FieldSim";
import {
  TOUCH_HOLD_MS,
  createTouchGesture,
  inLitPool,
  rayPlaneCell,
  touchEnd,
  touchHoldElapsed,
  touchMove,
  touchStart,
} from "./pointerMath";

const ACTUATOR_DEPTH = 2.8;
const ACTUATOR_DEPTH_PRESSED = 4;

export interface PointerActuatorOptions {
  sim: FieldSim;
  camera: PerspectiveCamera;
  centerX: number;
  centerY: number;
  reliefRadius: number;
  /** True while the opening plays or the scene is frozen: pointer input is ignored. */
  blocked: () => boolean;
  invalidate: () => void;
}

/** Turns the pointer into the sim's actuator (docs/DESIGN.md, I-1). Passive listeners only. */
export function attachPointerActuator(o: PointerActuatorOptions): () => void {
  const controller = new AbortController();
  const opts = { passive: true, signal: controller.signal } as const;
  const radius = window.matchMedia("(pointer: coarse)").matches ? 5 : 8;
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const cell = { col: 0, row: 0 };
  const gesture = createTouchGesture();
  let holdTimer = 0;
  let lastX = 0;
  let lastY = 0;

  const release = (): void => {
    o.sim.releaseActuator();
    o.invalidate();
  };

  const press = (x: number, y: number, deep: boolean): void => {
    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, o.camera);
    const hit = rayPlaneCell(raycaster.ray.origin, raycaster.ray.direction, o.sim.cols, o.sim.rows, cell);
    if (hit && inLitPool(cell.col, cell.row, o.centerX, o.centerY, o.reliefRadius)) {
      o.sim.setActuator(cell.col, cell.row, radius, deep ? ACTUATOR_DEPTH_PRESSED : ACTUATOR_DEPTH);
      o.invalidate();
    } else {
      release();
    }
  };

  const cancelTouch = (): void => {
    window.clearTimeout(holdTimer);
    const engaged = gesture.phase === "engaged";
    touchEnd(gesture);
    if (engaged) release();
  };

  const onMove = (e: PointerEvent): void => {
    if (o.blocked()) return;
    lastX = e.clientX;
    lastY = e.clientY;
    if (e.pointerType === "touch") {
      if (touchMove(gesture, e.clientX, e.clientY)) press(e.clientX, e.clientY, false);
      else if (gesture.phase === "idle") window.clearTimeout(holdTimer);
      return;
    }
    press(e.clientX, e.clientY, (e.buttons & 1) === 1);
  };

  const onDown = (e: PointerEvent): void => {
    if (o.blocked()) return;
    lastX = e.clientX;
    lastY = e.clientY;
    if (e.pointerType === "touch") {
      const slot = experienceStore.getState().anchors.heroFigure;
      const inside =
        !!slot &&
        e.clientX >= slot.x &&
        e.clientX <= slot.x + slot.width &&
        e.clientY >= slot.y &&
        e.clientY <= slot.y + slot.height;
      touchStart(gesture, e.clientX, e.clientY, inside);
      window.clearTimeout(holdTimer);
      if (inside) {
        holdTimer = window.setTimeout(() => {
          if (!o.blocked() && touchHoldElapsed(gesture)) press(lastX, lastY, false);
        }, TOUCH_HOLD_MS);
      }
      return;
    }
    press(e.clientX, e.clientY, true);
  };

  const onUp = (e: PointerEvent): void => {
    if (e.pointerType === "touch") {
      cancelTouch();
      return;
    }
    if (!o.blocked()) press(e.clientX, e.clientY, false);
  };

  window.addEventListener("pointermove", onMove, opts);
  window.addEventListener("pointerdown", onDown, opts);
  window.addEventListener("pointerup", onUp, opts);
  window.addEventListener("pointercancel", cancelTouch, opts);
  window.addEventListener("blur", release, opts);
  document.documentElement.addEventListener("pointerleave", release, opts);

  return () => {
    controller.abort();
    window.clearTimeout(holdTimer);
    o.sim.releaseActuator();
  };
}
