import { chooseInitialTier, type Capabilities, type TierId } from "./quality";

export const VISUALS_STORAGE_KEY = "bitfield:visuals";

/** `?tier=0..3` as a tier id, or null when absent or invalid. */
export function parseTierOverride(search: string): TierId | null {
  const raw = new URLSearchParams(search).get("tier");
  if (raw === null || !/^[0-3]$/.test(raw)) return null;
  return Number(raw) as TierId;
}

/** `?lite` (with or without a value) or the stored Visuals preference. */
export function isLiteRequested(search: string, stored: string | null): boolean {
  return new URLSearchParams(search).has("lite") || stored === "lite";
}

export function isMobileUserAgent(userAgent: string, coarsePointer: boolean): boolean {
  return /android|iphone|ipad|ipod|mobile/i.test(userAgent) || (coarsePointer && /macintosh/i.test(userAgent));
}

/** Software rasterizers that pass failIfMajorPerformanceCaveat in some browsers (headless Chrome, VMs). */
export function isSoftwareRenderer(name: string | null): boolean {
  return name !== null && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

export interface ProbeResult {
  webgl2: boolean;
  majorPerformanceCaveat: boolean;
  gpuRenderer: string | null;
}

export function buildCapabilities(input: {
  probe: ProbeResult;
  search: string;
  stored: string | null;
  saveData: boolean;
  reducedData: boolean;
  userAgent: string;
  coarsePointer: boolean;
}): Capabilities {
  return {
    webgl2: input.probe.webgl2,
    majorPerformanceCaveat: input.probe.majorPerformanceCaveat,
    saveData: input.saveData,
    litePreference: isLiteRequested(input.search, input.stored),
    reducedData: input.reducedData,
    isMobile: isMobileUserAgent(input.userAgent, input.coarsePointer),
    gpuRenderer: input.probe.gpuRenderer,
  };
}

/** The starting tier. `?tier=` wins, except that without WebGL2 only tier 0 is possible. */
export function resolveTier(capabilities: Capabilities, search: string): TierId {
  const override = parseTierOverride(search);
  if (override !== null && (override === 0 || capabilities.webgl2)) return override;
  return chooseInitialTier(capabilities);
}

function release(gl: WebGL2RenderingContext): void {
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}

/** Browser-only: asks the GPU what it is. Creates (and releases) throwaway contexts. */
export function probeWebgl(): ProbeResult {
  const canvas = document.createElement("canvas");
  const strict = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (strict) {
    const gpuRenderer = readRenderer(strict);
    release(strict);
    return { webgl2: true, majorPerformanceCaveat: isSoftwareRenderer(gpuRenderer), gpuRenderer };
  }
  // A fresh canvas: a failed context request can leave the first one unusable.
  const lenient = document.createElement("canvas").getContext("webgl2");
  if (!lenient) return { webgl2: false, majorPerformanceCaveat: false, gpuRenderer: null };
  const gpuRenderer = readRenderer(lenient);
  release(lenient);
  return { webgl2: true, majorPerformanceCaveat: true, gpuRenderer };
}

function readRenderer(gl: WebGL2RenderingContext): string | null {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (!info) return null;
  const name: unknown = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  return typeof name === "string" && name.length > 0 ? name : null;
}

interface NetworkInformationLike {
  saveData?: boolean;
}

/** Browser-only: gathers everything chooseInitialTier needs. */
export function detectCapabilities(): Capabilities {
  const nav = navigator as Navigator & { connection?: NetworkInformationLike };
  return buildCapabilities({
    probe: probeWebgl(),
    search: window.location.search,
    stored: safeStorageGet(VISUALS_STORAGE_KEY),
    saveData: nav.connection?.saveData === true,
    reducedData: window.matchMedia("(prefers-reduced-data: reduce)").matches,
    userAgent: navigator.userAgent,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  });
}

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
