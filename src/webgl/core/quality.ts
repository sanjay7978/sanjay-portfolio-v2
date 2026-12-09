export type TierId = 0 | 1 | 2 | 3;

export interface TierSpec {
  id: TierId;
  name: "static" | "low" | "medium" | "high";
  landscape: [number, number];
  portrait: [number, number];
  chamfer: boolean;
  dprCap: number;
  shadowSteps: number;
}

export const TIERS: Record<TierId, TierSpec> = {
  3: { id: 3, name: "high", landscape: [192, 108], portrait: [72, 128], chamfer: true, dprCap: 2, shadowSteps: 12 },
  2: { id: 2, name: "medium", landscape: [144, 81], portrait: [60, 108], chamfer: true, dprCap: 1.5, shadowSteps: 8 },
  1: { id: 1, name: "low", landscape: [96, 54], portrait: [45, 80], chamfer: false, dprCap: 1, shadowSteps: 4 },
  0: { id: 0, name: "static", landscape: [0, 0], portrait: [0, 0], chamfer: false, dprCap: 1, shadowSteps: 0 },
};

export interface Capabilities {
  webgl2: boolean;
  majorPerformanceCaveat: boolean;
  saveData: boolean;
  litePreference: boolean;
  reducedData: boolean;
  isMobile: boolean;
  gpuRenderer: string | null;
}

function mobileTier(gpu: string | null): TierId {
  if (!gpu) return 2;
  const g = gpu.toLowerCase();
  if (g.includes("apple gpu")) return 2;
  const apple = /apple a(\d+)/.exec(g);
  if (apple) return Number(apple[1]) >= 15 ? 2 : 1;
  const adreno = /adreno[^0-9]*(\d+)/.exec(g);
  if (adreno) return Number(adreno[1]) >= 600 ? 2 : 1;
  const mali = /mali-?\s*g(\d+)/.exec(g);
  if (mali) return Number(mali[1]) >= 70 ? 2 : 1;
  if (/immortalis|xclipse/.test(g)) return 2;
  if (/mali|powervr|videocore|vivante|tegra/.test(g)) return 1;
  return 2;
}

function desktopTier(gpu: string | null): TierId {
  if (!gpu) return 3;
  const g = gpu.toLowerCase();
  if (/apple|nvidia|geforce|radeon|amd/.test(g)) return 3;
  if (g.includes("intel")) return 2;
  return 3;
}

export function chooseInitialTier(c: Capabilities): TierId {
  if (c.litePreference || c.saveData || c.reducedData || !c.webgl2 || c.majorPerformanceCaveat) {
    return 0;
  }
  return c.isMobile ? mobileTier(c.gpuRenderer) : desktopTier(c.gpuRenderer);
}

export function fieldSize(tier: TierId, portrait: boolean): [number, number] {
  const t = TIERS[tier];
  return portrait ? t.portrait : t.landscape;
}
