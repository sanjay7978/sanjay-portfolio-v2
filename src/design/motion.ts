/**
 * Motion tokens (docs/DESIGN.md, "Motion design system").
 * Durations in milliseconds; springs as natural frequency (rad/s) and damping ratio.
 */
export const duration = {
  instant: 80,
  fast: 160,
  base: 280,
  slow: 560,
  /** Field wavefront from the centre to the edge. */
  wave: 1100,
  camera: 1200,
  opening: 2400,
} as const;

export const easing = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  in: "cubic-bezier(0.55, 0, 1, 0.45)",
  linear: "linear",
} as const;

export const spring = {
  pin: { omega: 16, zeta: 0.78 },
  actuator: { omega: 24, zeta: 0.9 },
  camera: { omega: 3.5, zeta: 1 },
  ui: { omega: 20, zeta: 0.9 },
} as const;

/** A pin that changes state glows with heat that halves every 220 ms. */
export const heatHalfLifeMs = 220;

/** Split-flap digest readout: only changed characters turn. */
export const splitFlap = { flipMs: 90, staggerMs: 14 } as const;
