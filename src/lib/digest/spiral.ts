export const DIGEST_BITS = 256;
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const R_NORM = Math.sqrt(DIGEST_BITS - 0.5);

/** Phyllotaxis position of bit i in unit space; bit 255 sits at r = 1. */
export function spiralPoint(i: number): { x: number; y: number; r: number } {
  const r = Math.sqrt(i + 0.5) / R_NORM;
  const a = i * GOLDEN_ANGLE;
  return { x: r * Math.cos(a), y: r * Math.sin(a), r };
}

let pointsCache: Float32Array | null = null;
let spacingCache: number | null = null;

/** x/y pairs for all 256 bits. Cached; do not mutate. */
export function spiralPoints(): Float32Array {
  if (!pointsCache) {
    const p = new Float32Array(DIGEST_BITS * 2);
    for (let i = 0; i < DIGEST_BITS; i++) {
      const s = spiralPoint(i);
      p[i * 2] = s.x;
      p[i * 2 + 1] = s.y;
    }
    pointsCache = p;
  }
  return pointsCache;
}

/** Mean nearest-neighbour distance in unit space. Cached. */
export function nearestNeighbourSpacing(): number {
  if (spacingCache === null) {
    const p = spiralPoints();
    let sum = 0;
    for (let i = 0; i < DIGEST_BITS; i++) {
      let best = Infinity;
      for (let j = 0; j < DIGEST_BITS; j++) {
        if (i === j) continue;
        const dx = p[i * 2] - p[j * 2];
        const dy = p[i * 2 + 1] - p[j * 2 + 1];
        const d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
      sum += Math.sqrt(best);
    }
    spacingCache = sum / DIGEST_BITS;
  }
  return spacingCache;
}

/** The wave travels from the centre outward. */
export function waveDelayMs(i: number, durationMs: number): number {
  return (Math.sqrt(i + 0.5) / R_NORM) * durationMs;
}

/** Hex character k holds bits 4k..4k+3; null when none of them flipped. */
export function hexCharDelayMs(
  charIndex: number,
  flipped: ReadonlySet<number>,
  durationMs: number,
): number | null {
  let sum = 0;
  let n = 0;
  for (let b = charIndex * 4; b < charIndex * 4 + 4; b++) {
    if (flipped.has(b)) {
      sum += waveDelayMs(b, durationMs);
      n++;
    }
  }
  return n === 0 ? null : sum / n;
}

/**
 * Static wave delay for hex character k (bits 4k..4k+3): the mean arrival time of its four bits.
 * It depends only on position, never on which bits flipped, so a later wave can never overtake
 * an earlier one at the same character (docs/DECISIONS.md, D-037).
 */
export function nibbleDelayMs(charIndex: number, durationMs: number): number {
  let sum = 0;
  for (let b = 0; b < 4; b++) sum += waveDelayMs(charIndex * 4 + b, durationMs);
  return sum / 4;
}
