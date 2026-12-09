/** A bank of independent critically (or otherwise) damped springs, allocation-free per step. */
export class SpringBank {
  readonly value: Float64Array;
  readonly target: Float64Array;
  private readonly velocity: Float64Array;
  private readonly eps: Float64Array;

  constructor(
    initial: ArrayLike<number>,
    private readonly omega: number,
    private readonly zeta: number,
    epsilon: ArrayLike<number>,
  ) {
    this.value = Float64Array.from(initial);
    this.target = Float64Array.from(initial);
    this.velocity = new Float64Array(initial.length);
    this.eps = Float64Array.from(epsilon);
  }

  /** Jump to the target with no motion. */
  snap(): void {
    this.value.set(this.target);
    this.velocity.fill(0);
  }

  get settled(): boolean {
    for (let i = 0; i < this.value.length; i++) {
      if (Math.abs(this.target[i] - this.value[i]) > this.eps[i] || Math.abs(this.velocity[i]) > this.eps[i]) {
        return false;
      }
    }
    return true;
  }

  /** Advances by dt seconds in sub-steps of at most 1/120 s. Returns true while still moving. */
  step(dt: number): boolean {
    if (this.settled) {
      this.snap();
      return false;
    }
    const h = 1 / 120;
    let remaining = Math.min(dt, 0.25);
    const w2 = this.omega * this.omega;
    const damp = 2 * this.zeta * this.omega;
    while (remaining > 1e-9) {
      const s = Math.min(h, remaining);
      for (let i = 0; i < this.value.length; i++) {
        const a = w2 * (this.target[i] - this.value[i]) - damp * this.velocity[i];
        this.velocity[i] += a * s;
        this.value[i] += this.velocity[i] * s;
      }
      remaining -= s;
    }
    if (this.settled) {
      this.snap();
      return false;
    }
    return true;
  }
}
