import { describe, expect, it } from "vitest";
import { SpringBank } from "@/webgl/core/spring";

describe("SpringBank", () => {
  it("settles on the target without overshoot when critically damped", () => {
    const s = new SpringBank([0, 0], 3.5, 1, [0.001, 0.001]);
    s.target[0] = 10;
    s.target[1] = -4;
    let peak = 0;
    let frames = 0;
    while (s.step(1 / 60) && frames++ < 1000) peak = Math.max(peak, s.value[0]);
    expect(peak).toBeLessThanOrEqual(10.01);
    expect(Array.from(s.value)).toEqual([10, -4]);
    expect(frames).toBeLessThan(400);
  });

  it("snap jumps", () => {
    const s = new SpringBank([0], 3.5, 1, [0.01]);
    s.target[0] = 5;
    s.snap();
    expect(s.settled).toBe(true);
    expect(s.value[0]).toBe(5);
  });
});
