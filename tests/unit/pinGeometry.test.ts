import { describe, expect, it } from "vitest";
import { FACET_CHAMFER, FACET_SIDE, FACET_TOP, PIN_DEPTH, createPinGeometry } from "@/webgl/field/pinGeometry";

function stats(chamfer: boolean) {
  const g = createPinGeometry({ chamfer });
  const pos = g.getAttribute("position");
  const nor = g.getAttribute("normal");
  const facet = g.getAttribute("facet");
  return { g, pos, nor, facet, triangles: pos.count / 3 };
}

describe("createPinGeometry", () => {
  it("has 18 triangles chamfered and 10 plain, non-indexed", () => {
    expect(stats(true).triangles).toBe(18);
    expect(stats(false).triangles).toBe(10);
    expect(stats(true).g.index).toBeNull();
  });

  it("has no downward-facing triangles and every winding agrees with its normal", () => {
    for (const chamfer of [true, false]) {
      const { pos, nor } = stats(chamfer);
      for (let t = 0; t < pos.count / 3; t++) {
        const a = t * 3;
        const ux = pos.getX(a + 1) - pos.getX(a);
        const uy = pos.getY(a + 1) - pos.getY(a);
        const uz = pos.getZ(a + 1) - pos.getZ(a);
        const vx = pos.getX(a + 2) - pos.getX(a);
        const vy = pos.getY(a + 2) - pos.getY(a);
        const vz = pos.getZ(a + 2) - pos.getZ(a);
        const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        expect(n[1]).toBeGreaterThanOrEqual(-1e-9);
        const dot = n[0] * nor.getX(a) + n[1] * nor.getY(a) + n[2] * nor.getZ(a);
        expect(dot).toBeGreaterThan(0);
      }
    }
  });

  it("tops at y = 0, bottoms at -PIN_DEPTH, and labels facets", () => {
    const { pos, facet } = stats(true);
    let maxY = -Infinity;
    let minY = Infinity;
    const counts = [0, 0, 0];
    for (let i = 0; i < pos.count; i++) {
      maxY = Math.max(maxY, pos.getY(i));
      minY = Math.min(minY, pos.getY(i));
      counts[facet.getX(i)]++;
    }
    expect(maxY).toBe(0);
    expect(minY).toBe(-PIN_DEPTH);
    expect(counts[FACET_TOP]).toBe(6);
    expect(counts[FACET_CHAMFER]).toBe(24);
    expect(counts[FACET_SIDE]).toBe(24);
    const plain = stats(false);
    const plainCounts = [0, 0, 0];
    for (let i = 0; i < plain.pos.count; i++) plainCounts[plain.facet.getX(i)]++;
    expect(plainCounts).toEqual([24, 0, 6]);
  });
});
