/** Pure maths for the pointer actuator: ray to cell, the lit pool, and the touch engage gesture. */

/**
 * Intersects a ray with the plane y = 0 and converts the hit to cell coordinates
 * (col = x + (cols - 1) / 2, row = z + (rows - 1) / 2). Returns false when the ray misses
 * (parallel or pointing away); out is untouched then.
 */
export function rayPlaneCell(
  origin: { x: number; y: number; z: number },
  dir: { x: number; y: number; z: number },
  cols: number,
  rows: number,
  out: { col: number; row: number },
): boolean {
  if (Math.abs(dir.y) < 1e-9) return false;
  const t = -origin.y / dir.y;
  if (t < 0) return false;
  out.col = origin.x + dir.x * t + (cols - 1) / 2;
  out.row = origin.z + dir.z * t + (rows - 1) / 2;
  return true;
}

/** Inside the lit pool: within poolFactor x the relief radius of its centre. */
export function inLitPool(
  col: number,
  row: number,
  centerX: number,
  centerY: number,
  reliefRadius: number,
  poolFactor = 1.32,
): boolean {
  const limit = reliefRadius * poolFactor;
  return (col - centerX) ** 2 + (row - centerY) ** 2 <= limit * limit;
}

export const TOUCH_HOLD_MS = 180;
export const TOUCH_SLOP_PX = 10;

export interface TouchGesture {
  phase: "idle" | "pending" | "engaged";
  x0: number;
  y0: number;
}

export function createTouchGesture(): TouchGesture {
  return { phase: "idle", x0: 0, y0: 0 };
}

/** A touch started: it may engage later only when it began inside the hero slot. */
export function touchStart(g: TouchGesture, x: number, y: number, insideSlot: boolean): void {
  g.phase = insideSlot ? "pending" : "idle";
  g.x0 = x;
  g.y0 = y;
}

/** Movement while pending beyond the slop means scrolling: cancel. Returns true when engaged. */
export function touchMove(g: TouchGesture, x: number, y: number): boolean {
  if (g.phase === "pending" && Math.hypot(x - g.x0, y - g.y0) > TOUCH_SLOP_PX) g.phase = "idle";
  return g.phase === "engaged";
}

/** The hold timer fired. Returns true when the gesture engaged. */
export function touchHoldElapsed(g: TouchGesture): boolean {
  if (g.phase === "pending") g.phase = "engaged";
  return g.phase === "engaged";
}

export function touchEnd(g: TouchGesture): void {
  g.phase = "idle";
}
