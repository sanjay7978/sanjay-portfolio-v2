/** The opening sequence as data and pure functions (docs/VISION.md, Scene 0). Times in ms from its start. */

export const OPENING = {
  /** The first bit rises alone, then the wave takes over. */
  waveStart: 240,
  /** Height of the first bit's pin, in pin units. */
  firstBitHeight: 3,
  /** Centre to edge of the relief. */
  waveMs: 1400,
  waveJitter: 0.03,
  /** Camera Plan to Raking begins here. */
  cameraStart: 200,
  /** The key light sweeps over this window. */
  lightStart: 200,
  lightEnd: 2200,
  end: 2400,
  /** No opening when WebGL became ready later than this after navigation start. */
  lateReadyMs: 2500,
} as const;

/** Starting direction of the key light: high and almost frontal. Normalised on use. */
// Grazing from the back left (about 13°): the flat bed stays dark in the overhead Plan shot and the
// first pin to rise catches the light; the sweep then brings the key round to the front left.
export const START_LIGHT_DIRECTION: readonly [number, number, number] = [-0.7, 0.22, -0.68];

export interface OpeningGate {
  reducedMotion: boolean;
  freeze: boolean;
  noOpening: boolean;
  /** performance.now() when WebGL became ready (relative to navigation start). */
  readyAtMs: number;
  /** The current digest's version; above 0 means the visitor already typed. */
  digestVersion: number;
}

/** True when the opening should be skipped entirely and the final state shown. */
export function skipsOpening(g: OpeningGate): boolean {
  return (
    g.reducedMotion || g.freeze || g.noOpening || g.readyAtMs > OPENING.lateReadyMs || g.digestVersion > 0
  );
}

export interface OpeningPhase {
  /** The first bit's pin is up (from 0). */
  firstBit: boolean;
  /** The wave has been released (from waveStart). */
  wave: boolean;
  /** The camera move has been started (from cameraStart). */
  camera: boolean;
  done: boolean;
}

export function phaseAt(t: number): OpeningPhase {
  return {
    firstBit: t >= 0,
    wave: t >= OPENING.waveStart,
    camera: t >= OPENING.cameraStart,
    done: t >= OPENING.end,
  };
}

export function easeInOutCubic(x: number): number {
  const k = x < 0 ? 0 : x > 1 ? 1 : x;
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

/** 0 at the start direction, 1 at the final one. */
export function lightMixAt(t: number): number {
  return easeInOutCubic((t - OPENING.lightStart) / (OPENING.lightEnd - OPENING.lightStart));
}

/** Writes the normalised blend of two directions into out (no allocation). */
export function blendDirection(
  out: { x: number; y: number; z: number },
  from: { x: number; y: number; z: number },
  to: { x: number; y: number; z: number },
  k: number,
): void {
  const x = from.x + (to.x - from.x) * k;
  const y = from.y + (to.y - from.y) * k;
  const z = from.z + (to.z - from.z) * k;
  const len = Math.hypot(x, y, z) || 1;
  out.x = x / len;
  out.y = y / len;
  out.z = z / len;
}
