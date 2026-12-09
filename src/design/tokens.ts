/**
 * Design tokens: the single source of truth for values shared by CSS and WebGL.
 * Change docs/DESIGN.md first, then this file (AGENTS.md, "Keeping docs current").
 */
import { duration, easing } from "./motion";

export const color = {
  obsidian: "#08090B",
  graphite: "#16181C",
  graphite2: "#202328",
  steel: "#5C6168",
  titaniumDim: "#7E838A",
  titanium: "#A3A7AD",
  pearl: "#E9E7E1",
  heatBlue: "#5B78FF",
  heatBlueLight: "#8FA2FF",
} as const;

export interface TypeRole {
  size: string;
  lineHeight: number;
  tracking: string;
  weight: number;
  /** Archivo width axis (62 to 125). Omitted for Chivo Mono. */
  width?: number;
}

export const type = {
  displayXL: { size: "clamp(4.5rem, 9.5vw, 11rem)", lineHeight: 0.9, tracking: "-0.03em", weight: 260, width: 125 },
  displayL: { size: "clamp(2.75rem, 5.6vw, 5.25rem)", lineHeight: 0.96, tracking: "-0.02em", weight: 300, width: 115 },
  heading: { size: "clamp(1.5rem, 2.4vw, 2.25rem)", lineHeight: 1.1, tracking: "-0.01em", weight: 450, width: 100 },
  lead: { size: "clamp(1.25rem, 1.55vw, 1.5rem)", lineHeight: 1.4, tracking: "-0.005em", weight: 350, width: 100 },
  body: { size: "1.0625rem", lineHeight: 1.55, tracking: "0em", weight: 400, width: 100 },
  small: { size: "0.875rem", lineHeight: 1.45, tracking: "0.005em", weight: 450, width: 90 },
  data: { size: "0.9375rem", lineHeight: 1.5, tracking: "0em", weight: 400 },
  dataLarge: { size: "clamp(1rem, 1.3vw, 1.25rem)", lineHeight: 1.3, tracking: "0.02em", weight: 300 },
} as const satisfies Record<string, TypeRole>;

/** Spacing scale in px: space-1 to space-11. */
export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192] as const;

export const layout = {
  margin: "clamp(20px, 4vw, 64px)",
  gutter: "clamp(16px, 1.6vw, 28px)",
  measure: "68ch",
  chamfer: "4px",
  headerHeight: "72px",
} as const;

export const breakpoint = { sm: 480, md: 768, lg: 1024, xl: 1280, xxl: 1600 } as const;

export const z = { canvas: 0, page: 10, header: 20, sheet: 30, toast: 40, skip: 50 } as const;

const kebab = (key: string) => key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** CSS custom properties for :root, generated from the tokens above. */
export function cssVariables(): string {
  const vars: string[] = [];
  for (const [k, v] of Object.entries(color)) vars.push(`--color-${kebab(k)}:${v}`);
  for (const [k, role] of Object.entries(type) as [string, TypeRole][]) {
    const name = kebab(k);
    vars.push(`--type-${name}-size:${role.size}`);
    vars.push(`--type-${name}-line-height:${role.lineHeight}`);
    vars.push(`--type-${name}-tracking:${role.tracking}`);
    vars.push(`--type-${name}-weight:${role.weight}`);
    if (role.width !== undefined) vars.push(`--type-${name}-width:${role.width}`);
  }
  space.forEach((v, i) => vars.push(`--space-${i + 1}:${v}px`));
  for (const [k, v] of Object.entries(layout)) vars.push(`--layout-${kebab(k)}:${v}`);
  for (const [k, v] of Object.entries(z)) vars.push(`--z-${kebab(k)}:${v}`);
  for (const [k, v] of Object.entries(duration)) vars.push(`--duration-${kebab(k)}:${v}ms`);
  for (const [k, v] of Object.entries(easing)) vars.push(`--ease-${kebab(k)}:${v}`);
  return `:root{${vars.join(";")}}`;
}
