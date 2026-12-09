/** A camera shot as data (docs/DESIGN.md, "Materials, light and camera"). Angles in degrees. */
export interface Shot {
  name: ShotName;
  elevation: number;
  azimuth: number;
  /** Vertical field of view. */
  fov: number;
}

export type ShotName = "plan" | "raking";

export const SHOTS: Record<ShotName, Shot> = {
  plan: { name: "plan", elevation: 88, azimuth: 0, fov: 20 },
  raking: { name: "raking", elevation: 32, azimuth: -10, fov: 30 },
};

export const DEFAULT_SHOT: ShotName = "raking";

export function parseShotOverride(search: string): ShotName | null {
  const raw = new URLSearchParams(search).get("shot");
  return raw === "plan" || raw === "raking" ? raw : null;
}
