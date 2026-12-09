import type { Shot } from "./shots";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FitInput {
  cols: number;
  rows: number;
  /** Highest relief above the pin plane, in pin units. */
  reliefHeight?: number;
  shot: Pick<Shot, "elevation" | "azimuth" | "fov">;
  viewport: { width: number; height: number };
  anchor: Rect;
  /** Fraction of the anchor kept empty on each side. */
  margin?: number;
  /** Half-size of the region to frame, in pin units; defaults to the whole field. */
  extent?: { halfX: number; halfZ: number };
}

export interface FitResult {
  /** Camera distance from the field centre. */
  distance: number;
  /** Arguments for PerspectiveCamera.setViewOffset (fullWidth/fullHeight are the viewport). */
  offsetX: number;
  offsetY: number;
}

const DEG = Math.PI / 180;

/**
 * Camera distance and principal-point shift so the field's bounding box fits inside the anchor
 * (minus a margin) and its centre lands on the anchor's centre. The camera looks at the origin
 * from the shot's elevation and azimuth; azimuth 0 is the +z side.
 */
export function fitCamera(input: FitInput): FitResult {
  const { cols, rows, shot, viewport, anchor } = input;
  const margin = input.margin ?? 0.06;
  const relief = input.reliefHeight ?? 3;
  const el = shot.elevation * DEG;
  const az = shot.azimuth * DEG;

  // Unit vectors: from the camera toward the target, screen right, screen up.
  const dirX = -Math.sin(az) * Math.cos(el);
  const dirY = -Math.sin(el);
  const dirZ = -Math.cos(az) * Math.cos(el);
  // right = dir x worldUp, normalised.
  let rx = -dirZ;
  let rz = dirX;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl;
  rz /= rl;
  const ry = 0;
  // up = right x dir.
  const ux = ry * dirZ - rz * dirY;
  const uy = rz * dirX - rx * dirZ;
  const uz = rx * dirY - ry * dirX;

  const hx = input.extent?.halfX ?? cols / 2;
  const hz = input.extent?.halfZ ?? rows / 2;
  const f0 = viewport.height / 2 / Math.tan((shot.fov * DEG) / 2);
  const maxW = anchor.width * (1 - 2 * margin);
  const maxH = anchor.height * (1 - 2 * margin);

  let radius = 0;
  const corners: number[] = [];
  for (const sx of [-1, 1]) {
    for (const sy of [0, relief]) {
      for (const sz of [-1, 1]) {
        const x = sx * hx;
        const z = sz * hz;
        corners.push(x, sy, z);
        radius = Math.max(radius, Math.hypot(x, sy, z));
      }
    }
  }

  // Projected bounding box in pixels, relative to the principal point, at a given distance.
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;
  function project(distance: number): void {
    minX = minY = Infinity;
    maxX = maxY = -Infinity;
    for (let i = 0; i < corners.length; i += 3) {
      const x = corners[i];
      const y = corners[i + 1];
      const z = corners[i + 2];
      const depth = distance + (x * dirX + y * dirY + z * dirZ);
      const sx = (f0 * (x * rx + y * ry + z * rz)) / depth;
      const sy = (-f0 * (x * ux + y * uy + z * uz)) / depth; // screen y grows downward
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
  }

  let lo = radius * 1.01;
  let hi = radius * 1e4;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    project(mid);
    if (maxX - minX <= maxW && maxY - minY <= maxH) hi = mid;
    else lo = mid;
  }
  const distance = hi;
  project(distance);

  // Where the bbox centre lands (px from viewport centre) versus where the anchor centre is.
  const wantX = anchor.x + anchor.width / 2 - viewport.width / 2;
  const wantY = anchor.y + anchor.height / 2 - viewport.height / 2;
  const shiftX = wantX - (minX + maxX) / 2;
  const shiftY = wantY - (minY + maxY) / 2;
  // A window moved by +offset shows the content moved by -offset.
  return { distance, offsetX: -shiftX, offsetY: -shiftY };
}

/** Anchor to use when the DOM has not reported one. */
export function defaultAnchor(width: number, height: number): Rect {
  return width >= height
    ? { x: width * 0.45, y: 0, width: width * 0.55, height }
    : { x: 0, y: 0, width, height };
}
