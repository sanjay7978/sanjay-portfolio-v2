export interface SpringParams {
  omega: number;
  zeta: number;
}

export interface FieldSimOptions {
  cols: number;
  rows: number;
  pin?: SpringParams;
  actuator?: SpringParams;
  /** Heat half-life in seconds. */
  heatHalfLife?: number;
  fixedStep?: number;
  maxSubsteps?: number;
  restEpsilon?: number;
}

export interface WaveSchedule {
  originX: number;
  originY: number;
  /** Cells per second. */
  speed: number;
  /** Seconds, maximum absolute value, deterministic per pin. */
  jitter?: number;
}

const HEAT_AWAKE = 0.001;
const ACTUATOR_OFF = 1e-5;

/** Deterministic hash of an integer to [-1, 1]. */
function hash11(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

export class FieldSim {
  readonly cols: number;
  readonly rows: number;
  readonly count: number;
  readonly height: Float32Array;
  readonly velocity: Float32Array;
  readonly heat: Float32Array;
  readonly target: Float32Array;
  time = 0;

  private readonly pin: SpringParams;
  private readonly act: SpringParams;
  private readonly heatDecay: number;
  private readonly fixedStep: number;
  private readonly maxSubsteps: number;
  private readonly eps: number;

  private readonly pendTarget: Float32Array;
  private readonly pendTargetAt: Float64Array;
  private pendTargetCount = 0;
  private readonly pendHeat: Float32Array;
  private readonly pendHeatAt: Float64Array;
  private pendHeatCount = 0;

  // Actuator: current (spring-driven) and requested state.
  private ax = 0;
  private ay = 0;
  private ad = 0;
  private avx = 0;
  private avy = 0;
  private avd = 0;
  private rx = 0;
  private ry = 0;
  private rd = 0;
  private radius = 1;

  private readonly colFactor: Float32Array;
  private acc = 0;
  private asleep = true;

  constructor(options: FieldSimOptions) {
    this.cols = options.cols;
    this.rows = options.rows;
    this.count = options.cols * options.rows;
    this.pin = options.pin ?? { omega: 16, zeta: 0.78 };
    this.act = options.actuator ?? { omega: 24, zeta: 0.9 };
    this.heatDecay = Math.pow(2, -(options.fixedStep ?? 1 / 120) / (options.heatHalfLife ?? 0.22));
    this.fixedStep = options.fixedStep ?? 1 / 120;
    this.maxSubsteps = options.maxSubsteps ?? 8;
    this.eps = options.restEpsilon ?? 1e-3;

    const n = this.count;
    this.height = new Float32Array(n);
    this.velocity = new Float32Array(n);
    this.heat = new Float32Array(n);
    this.target = new Float32Array(n);
    this.pendTarget = new Float32Array(n);
    this.pendTargetAt = new Float64Array(n).fill(Infinity);
    this.pendHeat = new Float32Array(n);
    this.pendHeatAt = new Float64Array(n).fill(Infinity);
    this.colFactor = new Float32Array(this.cols);
  }

  get awake(): boolean {
    return !this.asleep;
  }

  private startAt(i: number, s: WaveSchedule): number {
    const dx = (i % this.cols) - s.originX;
    const dy = Math.floor(i / this.cols) - s.originY;
    const j = s.jitter ? hash11(i) * s.jitter : 0;
    return this.time + Math.sqrt(dx * dx + dy * dy) / s.speed + j;
  }

  setTargets(next: Float32Array, schedule?: WaveSchedule): void {
    if (!schedule) {
      this.target.set(next);
      this.pendTargetAt.fill(Infinity);
      this.pendTargetCount = 0;
    } else {
      for (let i = 0; i < this.count; i++) {
        if (this.pendTargetAt[i] === Infinity) this.pendTargetCount++;
        const at = this.startAt(i, schedule);
        this.pendTarget[i] = next[i];
        this.pendTargetAt[i] = at;
        // Heat still pending belongs to the superseded wave: it must not land before the new height does.
        if (this.pendHeatAt[i] !== Infinity) this.pendHeatAt[i] = at;
      }
    }
    this.asleep = false;
  }

  addHeat(cells: ArrayLike<number>, amount = 1, schedule?: WaveSchedule): void {
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k];
      if (!schedule) {
        this.heat[c] = Math.min(1, this.heat[c] + amount);
      } else {
        const at = this.startAt(c, schedule);
        if (this.pendHeatAt[c] === Infinity) {
          this.pendHeatCount++;
          this.pendHeat[c] = Math.min(1, amount);
          this.pendHeatAt[c] = at;
        } else {
          // A newer heat replaces the pending one, so it arrives with the newest wave.
          this.pendHeat[c] = Math.min(1, amount);
          this.pendHeatAt[c] = at;
        }
      }
    }
    this.asleep = false;
  }

  setActuator(x: number, y: number, radius: number, depth: number): void {
    if (Math.abs(this.ad) < ACTUATOR_OFF && this.rd === 0) {
      this.ax = x;
      this.ay = y;
    }
    this.rx = x;
    this.ry = y;
    this.rd = depth;
    this.radius = Math.max(radius, 1e-3);
    this.asleep = false;
  }

  releaseActuator(): void {
    this.rd = 0;
    this.asleep = false;
  }

  private actuatorSettled(): boolean {
    const e = this.eps;
    return (
      Math.abs(this.rd - this.ad) < e &&
      Math.abs(this.avd) < e &&
      Math.abs(this.avx) < e &&
      Math.abs(this.avy) < e &&
      (this.rd === 0 || (Math.abs(this.rx - this.ax) < e && Math.abs(this.ry - this.ay) < e))
    );
  }

  step(dt: number): boolean {
    if (this.asleep) return false;
    const h = this.fixedStep;
    this.acc = Math.min(this.acc + dt, h * this.maxSubsteps);
    let n = Math.floor(this.acc / h + 1e-9);
    this.acc -= n * h;

    const { cols, rows } = this;
    const w2 = this.pin.omega * this.pin.omega;
    const damp = 2 * this.pin.zeta * this.pin.omega;
    const aw2 = this.act.omega * this.act.omega;
    const adamp = 2 * this.act.zeta * this.act.omega;
    const { height, velocity, heat, target, colFactor } = this;
    const eps = this.eps;
    let maxV = 0;
    let maxErr = 0;
    let maxHeat = 0;
    let measured = false;

    while (n-- > 0) {
      // Actuator spring.
      this.avx += (aw2 * (this.rx - this.ax) - adamp * this.avx) * h;
      this.avy += (aw2 * (this.ry - this.ay) - adamp * this.avy) * h;
      this.avd += (aw2 * (this.rd - this.ad) - adamp * this.avd) * h;
      this.ax += this.avx * h;
      this.ay += this.avy * h;
      this.ad += this.avd * h;

      const active = Math.abs(this.ad) > ACTUATOR_OFF;
      const sigma = this.radius / 2;
      const inv2s2 = 1 / (2 * sigma * sigma);
      const reach = Math.ceil(3 * sigma);
      const c0 = Math.max(0, Math.floor(this.ax - reach));
      const c1 = Math.min(cols - 1, Math.ceil(this.ax + reach));
      const r0 = Math.max(0, Math.floor(this.ay - reach));
      const r1 = Math.min(rows - 1, Math.ceil(this.ay + reach));
      if (active) {
        for (let c = c0; c <= c1; c++) {
          const dx = c - this.ax;
          colFactor[c] = Math.exp(-dx * dx * inv2s2);
        }
      }

      const t = this.time;
      const decay = this.heatDecay;
      const usePend = this.pendTargetCount > 0;
      const useHeat = this.pendHeatCount > 0;
      maxV = 0;
      maxErr = 0;
      maxHeat = 0;

      for (let r = 0; r < rows; r++) {
        const rowBase = r * cols;
        const inRow = active && r >= r0 && r <= r1;
        const dy = r - this.ay;
        const rowF = inRow ? this.ad * Math.exp(-dy * dy * inv2s2) : 0;
        for (let c = 0; c < cols; c++) {
          const i = rowBase + c;
          if (usePend && this.pendTargetAt[i] <= t) {
            target[i] = this.pendTarget[i];
            this.pendTargetAt[i] = Infinity;
            this.pendTargetCount--;
          }
          if (useHeat && this.pendHeatAt[i] <= t) {
            heat[i] = Math.min(1, heat[i] + this.pendHeat[i]);
            this.pendHeatAt[i] = Infinity;
            this.pendHeatCount--;
          }
          const off = inRow && c >= c0 && c <= c1 ? rowF * colFactor[c] : 0;
          const err = target[i] - off - height[i];
          const v = velocity[i] + (w2 * err - damp * velocity[i]) * h;
          velocity[i] = v;
          height[i] += v * h;

          let hv = heat[i] * decay;
          if (hv < HEAT_AWAKE * 0.5) hv = 0;
          heat[i] = hv;

          const av = v < 0 ? -v : v;
          const ae = err < 0 ? -err : err;
          if (av > maxV) maxV = av;
          if (ae > maxErr) maxErr = ae;
          if (hv > maxHeat) maxHeat = hv;
        }
      }
      this.time += h;
      measured = true;
    }

    if (measured) {
      this.asleep =
        this.pendTargetCount === 0 &&
        this.pendHeatCount === 0 &&
        maxV <= eps &&
        maxErr <= eps &&
        maxHeat <= HEAT_AWAKE &&
        this.actuatorSettled();
    }
    return !this.asleep;
  }

  settle(): void {
    if (this.pendTargetCount > 0) {
      for (let i = 0; i < this.count; i++) {
        if (this.pendTargetAt[i] !== Infinity) {
          this.target[i] = this.pendTarget[i];
          this.pendTargetAt[i] = Infinity;
        }
      }
      this.pendTargetCount = 0;
    }
    if (this.pendHeatCount > 0) {
      for (let i = 0; i < this.count; i++) {
        if (this.pendHeatAt[i] !== Infinity) {
          this.heat[i] = Math.min(1, this.heat[i] + this.pendHeat[i]);
          this.pendHeatAt[i] = Infinity;
        }
      }
      this.pendHeatCount = 0;
    }
    this.ax = this.rx;
    this.ay = this.ry;
    this.ad = this.rd;
    this.avx = this.avy = this.avd = 0;
    const sigma = this.radius / 2;
    const inv2s2 = 1 / (2 * sigma * sigma);
    let maxHeat = 0;
    for (let i = 0; i < this.count; i++) {
      let off = 0;
      if (Math.abs(this.ad) > ACTUATOR_OFF) {
        const dx = (i % this.cols) - this.ax;
        const dy = Math.floor(i / this.cols) - this.ay;
        off = this.ad * Math.exp(-(dx * dx + dy * dy) * inv2s2);
      }
      this.height[i] = this.target[i] - off;
      this.velocity[i] = 0;
      if (this.heat[i] > maxHeat) maxHeat = this.heat[i];
    }
    this.asleep = maxHeat <= HEAT_AWAKE;
  }
}
