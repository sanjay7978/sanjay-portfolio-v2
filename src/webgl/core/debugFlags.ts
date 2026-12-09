export interface DebugFlags {
  /** Show the frame-time overlay. */
  stats: boolean;
  /** Stop the frame loop once the scene has settled (for stills). */
  freeze: boolean;
  /** Skip the opening sequence and show the final state. */
  noOpening: boolean;
}

export function parseDebugFlags(search: string): DebugFlags {
  const params = new URLSearchParams(search);
  return { stats: params.has("stats"), freeze: params.has("freeze"), noOpening: params.has("noopening") };
}
