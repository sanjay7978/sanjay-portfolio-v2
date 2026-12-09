export type GovernorAction =
  | { type: "none" }
  | { type: "setDpr"; dpr: number }
  | { type: "dropTier" };

export interface GovernorOptions {
  windowSize?: number;
  slowMs?: number;
  slowForMs?: number;
  fastMs?: number;
  fastForMs?: number;
  dprStep?: number;
  minDpr?: number;
}

export interface Governor {
  sample(frameMs: number, nowMs: number): GovernorAction;
  suspend(): void;
  resume(): void;
  readonly dpr: number;
}

const NONE: GovernorAction = { type: "none" };
const DROP: GovernorAction = { type: "dropTier" };
const EPS = 1e-9;

export function createGovernor(
  initial: { dpr: number; dprCap: number },
  opts: GovernorOptions = {},
): Governor {
  const windowSize = opts.windowSize ?? 60;
  const slowMs = opts.slowMs ?? 20;
  const slowForMs = opts.slowForMs ?? 1500;
  const fastMs = opts.fastMs ?? 11;
  const fastForMs = opts.fastForMs ?? 8000;
  const dprStep = opts.dprStep ?? 0.25;
  const minDpr = opts.minDpr ?? 0.75;

  const ring = new Float64Array(windowSize);
  const scratch = new Float64Array(windowSize);
  let count = 0;
  let head = 0;
  let dpr = initial.dpr;
  let slowSince: number | null = null;
  let fastSince: number | null = null;
  let suspended = false;

  function resetTimers(): void {
    slowSince = null;
    fastSince = null;
  }

  function median(): number {
    scratch.set(ring);
    scratch.sort();
    return scratch[windowSize >> 1];
  }

  return {
    get dpr() {
      return dpr;
    },
    suspend() {
      suspended = true;
      resetTimers();
    },
    resume() {
      suspended = false;
      resetTimers();
      count = 0;
      head = 0;
    },
    sample(frameMs, nowMs) {
      if (suspended) return NONE;
      ring[head] = frameMs;
      head = (head + 1) % windowSize;
      if (count < windowSize) {
        count++;
        if (count < windowSize) return NONE;
      }
      const m = median();
      if (m > slowMs) {
        fastSince = null;
        slowSince ??= nowMs;
        if (nowMs - slowSince >= slowForMs) {
          resetTimers();
          if (dpr - minDpr > EPS) {
            dpr = Math.max(minDpr, dpr - dprStep);
            return { type: "setDpr", dpr };
          }
          return DROP;
        }
      } else if (m < fastMs) {
        slowSince = null;
        fastSince ??= nowMs;
        if (nowMs - fastSince >= fastForMs) {
          resetTimers();
          if (initial.dprCap - dpr > EPS) {
            dpr = Math.min(initial.dprCap, dpr + dprStep);
            return { type: "setDpr", dpr };
          }
        }
      } else {
        resetTimers();
      }
      return NONE;
    },
  };
}
