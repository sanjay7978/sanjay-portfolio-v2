import { describe, expect, it } from "vitest";
import {
  OPENING,
  blendDirection,
  easeInOutCubic,
  lightMixAt,
  phaseAt,
  skipsOpening,
} from "@/webgl/field/opening";
import {
  TOUCH_SLOP_PX,
  createTouchGesture,
  inLitPool,
  rayPlaneCell,
  touchEnd,
  touchHoldElapsed,
  touchMove,
  touchStart,
} from "@/webgl/field/pointerMath";

const base = { reducedMotion: false, freeze: false, noOpening: false, readyAtMs: 900, digestVersion: 0 };

describe("opening timeline", () => {
  it("orders the phases", () => {
    expect(phaseAt(0)).toEqual({ firstBit: true, wave: false, camera: false, done: false });
    expect(phaseAt(OPENING.cameraStart).camera).toBe(true);
    expect(phaseAt(OPENING.waveStart - 1).wave).toBe(false);
    expect(phaseAt(OPENING.waveStart).wave).toBe(true);
    expect(phaseAt(OPENING.end).done).toBe(true);
    expect(OPENING.end).toBe(2400);
  });

  it("eases the light from 0 to 1 and is monotonic", () => {
    expect(lightMixAt(0)).toBe(0);
    expect(lightMixAt(OPENING.lightEnd)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    let prev = -1;
    for (let t = 0; t <= 2400; t += 50) {
      const v = lightMixAt(t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });

  it("blends directions to unit length", () => {
    const out = { x: 0, y: 0, z: 0 };
    blendDirection(out, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 0.5);
    expect(Math.hypot(out.x, out.y, out.z)).toBeCloseTo(1);
    blendDirection(out, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 1);
    expect(out.x).toBeCloseTo(1);
  });

  it("decides when to skip", () => {
    expect(skipsOpening(base)).toBe(false);
    expect(skipsOpening({ ...base, reducedMotion: true })).toBe(true);
    expect(skipsOpening({ ...base, freeze: true })).toBe(true);
    expect(skipsOpening({ ...base, noOpening: true })).toBe(true);
    expect(skipsOpening({ ...base, readyAtMs: 2501 })).toBe(true);
    expect(skipsOpening({ ...base, readyAtMs: 2500 })).toBe(false);
    expect(skipsOpening({ ...base, digestVersion: 1 })).toBe(true);
  });
});

describe("pointer maths", () => {
  it("maps a ray to cell coordinates", () => {
    const out = { col: 0, row: 0 };
    // Straight down above the world origin: the centre of a 10 x 6 grid.
    expect(rayPlaneCell({ x: 0, y: 5, z: 0 }, { x: 0, y: -1, z: 0 }, 10, 6, out)).toBe(true);
    expect(out).toEqual({ col: 4.5, row: 2.5 });
    // Slanted ray: from (0,4,0) along (1,-1,2) hits y=0 at (4,0,8).
    rayPlaneCell({ x: 0, y: 4, z: 0 }, { x: 1, y: -1, z: 2 }, 10, 6, out);
    expect(out.col).toBeCloseTo(8.5);
    expect(out.row).toBeCloseTo(10.5);
  });

  it("misses when parallel or pointing away", () => {
    const out = { col: 7, row: 7 };
    expect(rayPlaneCell({ x: 0, y: 5, z: 0 }, { x: 1, y: 0, z: 0 }, 10, 6, out)).toBe(false);
    expect(rayPlaneCell({ x: 0, y: 5, z: 0 }, { x: 0, y: 1, z: 0 }, 10, 6, out)).toBe(false);
    expect(out).toEqual({ col: 7, row: 7 });
  });

  it("tests the lit pool at 1.32 x the relief radius", () => {
    expect(inLitPool(50 + 13.19, 50, 50, 50, 10)).toBe(true);
    expect(inLitPool(50 + 13.3, 50, 50, 50, 10)).toBe(false);
  });
});

describe("touch gesture", () => {
  it("engages after the hold when it stays put", () => {
    const g = createTouchGesture();
    touchStart(g, 100, 100, true);
    expect(touchMove(g, 100 + TOUCH_SLOP_PX, 100)).toBe(false);
    expect(g.phase).toBe("pending");
    expect(touchHoldElapsed(g)).toBe(true);
    expect(touchMove(g, 150, 150)).toBe(true);
    touchEnd(g);
    expect(g.phase).toBe("idle");
  });

  it("cancels on early movement (scrolling) and outside the slot", () => {
    const g = createTouchGesture();
    touchStart(g, 100, 100, true);
    touchMove(g, 100, 120);
    expect(touchHoldElapsed(g)).toBe(false);
    touchStart(g, 100, 100, false);
    expect(touchHoldElapsed(g)).toBe(false);
  });
});
