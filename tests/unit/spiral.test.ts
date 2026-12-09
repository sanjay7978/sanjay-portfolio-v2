import { describe, expect, it } from "vitest";
import {
  DIGEST_BITS,
  hexCharDelayMs,
  nearestNeighbourSpacing,
  spiralPoint,
  spiralPoints,
  waveDelayMs,
} from "@/lib/digest/spiral";

describe("spiral", () => {
  it("bit 255 sits on the unit circle", () => {
    expect(spiralPoint(255).r).toBeCloseTo(1, 12);
  });

  it("all points are inside the unit disc", () => {
    for (let i = 0; i < DIGEST_BITS; i++) {
      const p = spiralPoint(i);
      expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(spiralPoints()).toHaveLength(512);
    expect(spiralPoints()).toBe(spiralPoints());
  });

  it("has positive spacing", () => {
    expect(nearestNeighbourSpacing()).toBeGreaterThan(0);
  });

  it("wave delay increases with i", () => {
    for (let i = 1; i < DIGEST_BITS; i++) {
      expect(waveDelayMs(i, 900)).toBeGreaterThan(waveDelayMs(i - 1, 900));
    }
    expect(waveDelayMs(255, 900)).toBeCloseTo(900, 9);
  });

  it("hexCharDelayMs", () => {
    const flipped = new Set([4, 6]);
    expect(hexCharDelayMs(0, flipped, 900)).toBeNull();
    expect(hexCharDelayMs(1, flipped, 900)).toBeCloseTo(
      (waveDelayMs(4, 900) + waveDelayMs(6, 900)) / 2,
      9,
    );
  });
});
