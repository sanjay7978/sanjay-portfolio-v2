import { describe, expect, it } from "vitest";
import { createGovernor, type GovernorAction } from "@/webgl/core/governor";

/** Feed constant frame time at 16 ms cadence (or the frame time itself). */
function feed(g: ReturnType<typeof createGovernor>, frameMs: number, ms: number, start = 0): GovernorAction[] {
  const out: GovernorAction[] = [];
  const step = Math.max(frameMs, 1);
  for (let t = 0; t <= ms; t += step) out.push(g.sample(frameMs, start + t));
  return out;
}
const actions = (a: GovernorAction[]) => a.filter((x) => x.type !== "none");

describe("governor", () => {
  it("does nothing at a steady middle frame time", () => {
    const g = createGovernor({ dpr: 2, dprCap: 2 });
    expect(actions(feed(g, 16, 20000))).toEqual([]);
  });

  it("lowers DPR after slow frames, then drops tier at the floor", () => {
    const g = createGovernor({ dpr: 1, dprCap: 1 });
    const a = actions(feed(g, 30, 12000));
    expect(a[0]).toEqual({ type: "setDpr", dpr: 0.75 });
    expect(a[1]).toEqual({ type: "dropTier" });
    expect(g.dpr).toBe(0.75);
  });

  it("does not act before slowForMs", () => {
    const g = createGovernor({ dpr: 2, dprCap: 2 });
    expect(actions(feed(g, 30, 1200))).toEqual([]);
  });

  it("raises DPR after sustained fast frames, up to the cap", () => {
    const g = createGovernor({ dpr: 1.5, dprCap: 2 });
    const a = actions(feed(g, 8, 40000));
    expect(a).toEqual([
      { type: "setDpr", dpr: 1.75 },
      { type: "setDpr", dpr: 2 },
    ]);
    expect(g.dpr).toBe(2);
  });

  it("a brief spike does not trigger (median)", () => {
    const g = createGovernor({ dpr: 2, dprCap: 2 });
    const a: GovernorAction[] = [];
    for (let i = 0; i < 400; i++) a.push(g.sample(i % 10 === 0 ? 50 : 16, i * 16));
    expect(actions(a)).toEqual([]);
  });

  it("suspended always returns none; resume restarts", () => {
    const g = createGovernor({ dpr: 2, dprCap: 2 });
    g.suspend();
    expect(actions(feed(g, 40, 10000))).toEqual([]);
    g.resume();
    expect(actions(feed(g, 40, 10000, 20000)).length).toBeGreaterThan(0);
  });
});
