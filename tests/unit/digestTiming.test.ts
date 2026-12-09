import { describe, expect, it } from "vitest";
import { isSingleCharEdit } from "@/lib/digest/edits";
import { nibbleDelayMs, waveDelayMs } from "@/lib/digest/spiral";

describe("nibbleDelayMs", () => {
  it("is the mean of its four bits and increases with the character index", () => {
    const mean = (waveDelayMs(8, 1100) + waveDelayMs(9, 1100) + waveDelayMs(10, 1100) + waveDelayMs(11, 1100)) / 4;
    expect(nibbleDelayMs(2, 1100)).toBeCloseTo(mean, 9);
    for (let k = 1; k < 64; k++) expect(nibbleDelayMs(k, 1100)).toBeGreaterThan(nibbleDelayMs(k - 1, 1100));
    expect(nibbleDelayMs(63, 1100)).toBeLessThanOrEqual(1100);
  });
});

describe("isSingleCharEdit", () => {
  it.each([
    ["sanjay", "sanjaY", true],
    ["sanjay", "sanjayx", true],
    ["sanjay", "sanja", true],
    ["sanjay", "xsanjay", true],
    ["sanjay", "sanjay", false],
    ["sanjay", "sanjYY", false],
    ["sanjay", "", false],
    ["", "a", true],
    ["a", "", true],
    ["naïve", "naive", true],
  ])("%j → %j is %s", (a, b, expected) => {
    expect(isSingleCharEdit(a, b)).toBe(expected);
  });
});
