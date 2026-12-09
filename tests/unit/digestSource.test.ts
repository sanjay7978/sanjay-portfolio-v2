import { describe, expect, it } from "vitest";
import { createDigestLayout, footprintCellsFor, renderDigest } from "@/webgl/field/sources/digest";

const GRIDS: [number, number][] = [[192, 108], [144, 81], [96, 54], [60, 108], [45, 80]];

function bits(seed: number): Uint8Array {
  const b = new Uint8Array(256);
  let s = seed;
  for (let i = 0; i < 256; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    b[i] = s >>> 31;
  }
  return b;
}

describe("digest source", () => {
  it.each(GRIDS)("layout and output for %ix%i", (cols, rows) => {
    const layout = createDigestLayout(cols, rows);
    for (let i = 0; i < 256; i++) {
      expect(layout.positions[i * 2]).toBeGreaterThanOrEqual(0);
      expect(layout.positions[i * 2]).toBeLessThanOrEqual(cols - 1);
      expect(layout.positions[i * 2 + 1]).toBeGreaterThanOrEqual(0);
      expect(layout.positions[i * 2 + 1]).toBeLessThanOrEqual(rows - 1);
    }
    expect(layout.footprintOffsets).toHaveLength(257);
    const out = new Float32Array(cols * rows);
    renderDigest(layout, bits(7), out);
    for (const v of out) {
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(6);
    }
    expect(Math.max(...out)).toBeGreaterThan(1);
  });

  it("flipping one bit changes only its footprint", () => {
    const layout = createDigestLayout(144, 81);
    const a = bits(3);
    const b = a.slice();
    const flip = 100;
    b[flip] ^= 1;
    const outA = new Float32Array(144 * 81);
    const outB = new Float32Array(144 * 81);
    renderDigest(layout, a, outA);
    renderDigest(layout, b, outB);
    const foot = new Set(
      layout.footprintCells.subarray(layout.footprintOffsets[flip], layout.footprintOffsets[flip + 1]),
    );
    let changed = 0;
    for (let i = 0; i < outA.length; i++) {
      if (outA[i] !== outB[i]) {
        changed++;
        expect(foot.has(i)).toBe(true);
      }
    }
    expect(changed).toBeGreaterThan(0);
  });

  it("footprintCellsFor is unique and sorted", () => {
    const layout = createDigestLayout(96, 54);
    const cells = footprintCellsFor(layout, [0, 1, 2, 3, 3]);
    expect(cells.length).toBeGreaterThan(0);
    for (let i = 1; i < cells.length; i++) expect(cells[i]).toBeGreaterThan(cells[i - 1]);
  });
});
