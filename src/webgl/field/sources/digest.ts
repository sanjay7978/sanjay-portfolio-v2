import { DIGEST_BITS, nearestNeighbourSpacing, spiralPoint } from "@/lib/digest/spiral";

export interface DigestLayout {
  cols: number;
  rows: number;
  centerX: number;
  centerY: number;
  radiusCells: number;
  sigmaCells: number;
  /** 256 x/y pairs in cell coordinates. */
  positions: Float32Array;
  /** 257 prefix offsets into the footprint arrays. */
  footprintOffsets: Uint32Array;
  footprintCells: Uint32Array;
  footprintWeights: Float32Array;
}

/** The relief's radius as a fraction of half the grid's shorter side; the camera frames this disc. */
export const DIGEST_RADIUS_FRACTION = 0.84;

/** Radius of the digest relief in cells for a grid (centre to outermost bump centre). */
export function digestRadiusCells(cols: number, rows: number): number {
  return DIGEST_RADIUS_FRACTION * (Math.min(cols, rows) / 2);
}

export function createDigestLayout(
  cols: number,
  rows: number,
  opts: { radiusFraction?: number; sigmaFactor?: number; centerX?: number; centerY?: number } = {},
): DigestLayout {
  const centerX = opts.centerX ?? (cols - 1) / 2;
  const centerY = opts.centerY ?? (rows - 1) / 2;
  const radiusCells = (opts.radiusFraction ?? DIGEST_RADIUS_FRACTION) * (Math.min(cols, rows) / 2);
  const sigmaCells = (opts.sigmaFactor ?? 0.42) * nearestNeighbourSpacing() * radiusCells;
  const reach = 3 * sigmaCells;
  const inv2s2 = 1 / (2 * sigmaCells * sigmaCells);

  const positions = new Float32Array(DIGEST_BITS * 2);
  const offsets = new Uint32Array(DIGEST_BITS + 1);
  const cells: number[] = [];
  const weights: number[] = [];

  for (let i = 0; i < DIGEST_BITS; i++) {
    const p = spiralPoint(i);
    const px = centerX + p.x * radiusCells;
    const py = centerY + p.y * radiusCells;
    positions[i * 2] = px;
    positions[i * 2 + 1] = py;
    offsets[i] = cells.length;
    const c0 = Math.max(0, Math.ceil(px - reach));
    const c1 = Math.min(cols - 1, Math.floor(px + reach));
    const r0 = Math.max(0, Math.ceil(py - reach));
    const r1 = Math.min(rows - 1, Math.floor(py + reach));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const d2 = (c - px) * (c - px) + (r - py) * (r - py);
        if (d2 <= reach * reach) {
          cells.push(r * cols + c);
          weights.push(Math.exp(-d2 * inv2s2));
        }
      }
    }
  }
  offsets[DIGEST_BITS] = cells.length;

  return {
    cols,
    rows,
    centerX,
    centerY,
    radiusCells,
    sigmaCells,
    positions,
    footprintOffsets: offsets,
    footprintCells: Uint32Array.from(cells),
    footprintWeights: Float32Array.from(weights),
  };
}

export function renderDigest(
  layout: DigestLayout,
  bits: Uint8Array,
  out: Float32Array,
  opts: { raise?: number; dimple?: number } = {},
): void {
  const raise = opts.raise ?? 2.6;
  const dimple = opts.dimple ?? 0.8;
  const { footprintOffsets: off, footprintCells: cells, footprintWeights: w } = layout;
  out.fill(0);
  for (let i = 0; i < DIGEST_BITS; i++) {
    const v = bits[i] ? raise : -dimple;
    for (let k = off[i]; k < off[i + 1]; k++) out[cells[k]] += v * w[k];
  }
  for (let i = 0; i < out.length; i++) {
    const v = out[i];
    out[i] = v < -1 ? -1 : v > 6 ? 6 : v;
  }
}

/** Unique, sorted cells (weight above 0.05) touched by the given bits. */
export function footprintCellsFor(layout: DigestLayout, bitIndices: ArrayLike<number>): Uint32Array {
  const set = new Set<number>();
  const { footprintOffsets: off, footprintCells: cells, footprintWeights: w } = layout;
  for (let n = 0; n < bitIndices.length; n++) {
    const i = bitIndices[n];
    for (let k = off[i]; k < off[i + 1]; k++) if (w[k] > 0.05) set.add(cells[k]);
  }
  return Uint32Array.from(set).sort();
}
