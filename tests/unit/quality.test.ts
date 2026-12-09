import { describe, expect, it } from "vitest";
import { chooseInitialTier, fieldSize, TIERS, type Capabilities, type TierId } from "@/webgl/core/quality";

const base: Capabilities = {
  webgl2: true,
  majorPerformanceCaveat: false,
  saveData: false,
  litePreference: false,
  reducedData: false,
  isMobile: false,
  gpuRenderer: null,
};

const cases: [string, Partial<Capabilities>, TierId][] = [
  ["lite", { litePreference: true }, 0],
  ["save-data", { saveData: true }, 0],
  ["reduced data", { reducedData: true }, 0],
  ["no webgl2", { webgl2: false }, 0],
  ["software", { majorPerformanceCaveat: true }, 0],
  ["M3", { gpuRenderer: "ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)" }, 3],
  ["nvidia", { gpuRenderer: "ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11)" }, 3],
  ["radeon", { gpuRenderer: "ANGLE (AMD, AMD Radeon RX 6800 Direct3D11)" }, 3],
  ["intel", { gpuRenderer: "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)" }, 2],
  ["hidden desktop", { gpuRenderer: null }, 3],
  ["unknown desktop", { gpuRenderer: "Mystery GPU" }, 3],
  ["apple gpu mobile", { isMobile: true, gpuRenderer: "Apple GPU" }, 2],
  ["A14", { isMobile: true, gpuRenderer: "Apple A14 GPU" }, 1],
  ["A16", { isMobile: true, gpuRenderer: "Apple A16 GPU" }, 2],
  ["adreno 740", { isMobile: true, gpuRenderer: "ANGLE (Qualcomm, Adreno (TM) 740, OpenGL ES 3.2)" }, 2],
  ["adreno 530", { isMobile: true, gpuRenderer: "Adreno (TM) 530" }, 1],
  ["mali g78", { isMobile: true, gpuRenderer: "Mali-G78" }, 2],
  ["mali g52", { isMobile: true, gpuRenderer: "Mali-G52 MC2" }, 1],
  ["powervr", { isMobile: true, gpuRenderer: "PowerVR Rogue GE8320" }, 1],
  ["unknown mobile", { isMobile: true, gpuRenderer: null }, 2],
];

describe("quality", () => {
  it.each(cases)("%s", (_name, patch, tier) => {
    expect(chooseInitialTier({ ...base, ...patch })).toBe(tier);
  });

  it("fieldSize and TIERS", () => {
    expect(fieldSize(3, false)).toEqual([192, 108]);
    expect(fieldSize(3, true)).toEqual([72, 128]);
    expect(fieldSize(2, false)).toEqual([144, 81]);
    expect(fieldSize(1, true)).toEqual([45, 80]);
    expect(fieldSize(0, false)).toEqual([0, 0]);
    expect(TIERS[1].chamfer).toBe(false);
    expect(TIERS[3].shadowSteps).toBe(12);
  });
});
