import { describe, expect, it } from "vitest";
import {
  buildCapabilities,
  isLiteRequested,
  isMobileUserAgent,
  isSoftwareRenderer,
  parseTierOverride,
  resolveTier,
} from "@/webgl/core/capabilities";

const probe = { webgl2: true, majorPerformanceCaveat: false, gpuRenderer: "Apple M3" };
const base = {
  probe,
  search: "",
  stored: null,
  saveData: false,
  reducedData: false,
  userAgent: "Mozilla/5.0 (Macintosh)",
  coarsePointer: false,
};

describe("capabilities", () => {
  it("parses ?tier=", () => {
    expect(parseTierOverride("?tier=2")).toBe(2);
    expect(parseTierOverride("?tier=0")).toBe(0);
    expect(parseTierOverride("?tier=9")).toBeNull();
    expect(parseTierOverride("")).toBeNull();
  });

  it("detects lite from the URL or storage", () => {
    expect(isLiteRequested("?lite", null)).toBe(true);
    expect(isLiteRequested("", "lite")).toBe(true);
    expect(isLiteRequested("", "full")).toBe(false);
  });

  it("detects software renderers", () => {
    expect(isSoftwareRenderer("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)")).toBe(true);
    expect(isSoftwareRenderer("llvmpipe (LLVM 15)")).toBe(true);
    expect(isSoftwareRenderer("ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)")).toBe(false);
    expect(isSoftwareRenderer(null)).toBe(false);
  });

  it("detects mobile", () => {
    expect(isMobileUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17)", true)).toBe(true);
    expect(isMobileUserAgent("Mozilla/5.0 (Macintosh)", false)).toBe(false);
    expect(isMobileUserAgent("Mozilla/5.0 (Macintosh)", true)).toBe(true);
  });

  it("chooses tiers", () => {
    expect(resolveTier(buildCapabilities(base), "")).toBe(3);
    expect(resolveTier(buildCapabilities({ ...base, saveData: true }), "")).toBe(0);
    expect(resolveTier(buildCapabilities({ ...base, stored: "lite" }), "")).toBe(0);
    expect(resolveTier(buildCapabilities({ ...base, probe: { ...probe, majorPerformanceCaveat: true } }), "")).toBe(0);
    expect(resolveTier(buildCapabilities(base), "?tier=1")).toBe(1);
    const noGl = buildCapabilities({ ...base, probe: { webgl2: false, majorPerformanceCaveat: false, gpuRenderer: null } });
    expect(resolveTier(noGl, "?tier=3")).toBe(0);
  });
});
