import { describe, expect, it } from "vitest";
import { FieldSim } from "@/webgl/field/FieldSim";

function run(sim: FieldSim, seconds: number, dt = 1 / 60): void {
  for (let t = 0; t < seconds; t += dt) sim.step(dt);
}

describe("FieldSim", () => {
  it("converges to target within 1.5 s with small overshoot", () => {
    const sim = new FieldSim({ cols: 4, rows: 4 });
    sim.setTargets(new Float32Array(16).fill(1));
    let peak = 0;
    for (let t = 0; t < 1.5; t += 1 / 60) {
      sim.step(1 / 60);
      peak = Math.max(peak, sim.height[5]);
    }
    expect(Math.abs(sim.height[5] - 1)).toBeLessThan(5e-3);
    expect(peak).toBeLessThan(1.05);
  });

  it("stays finite with a huge frame", () => {
    const sim = new FieldSim({ cols: 8, rows: 8 });
    sim.setTargets(new Float32Array(64).fill(3));
    sim.step(0.5);
    expect(sim.height.every(Number.isFinite)).toBe(true);
    expect(sim.velocity.every(Number.isFinite)).toBe(true);
  });

  it("wave starts near pins before far pins", () => {
    const sim = new FieldSim({ cols: 20, rows: 1 });
    sim.setTargets(new Float32Array(20).fill(1), { originX: 0, originY: 0, speed: 20, jitter: 0.01 });
    run(sim, 0.3);
    expect(sim.height[2]).toBeGreaterThan(0.05);
    expect(sim.height[19]).toBe(0);
    expect(sim.awake).toBe(true);
  });

  it("sleeps after settling", () => {
    const sim = new FieldSim({ cols: 4, rows: 4 });
    expect(sim.awake).toBe(false);
    sim.setTargets(new Float32Array(16).fill(1));
    expect(sim.awake).toBe(true);
    run(sim, 3);
    expect(sim.awake).toBe(false);
    expect(sim.step(1 / 60)).toBe(false);
  });

  it("heat halves after one half-life", () => {
    const sim = new FieldSim({ cols: 4, rows: 4, heatHalfLife: 0.22 });
    sim.addHeat([3]);
    expect(sim.heat[3]).toBe(1);
    run(sim, 0.22, 1 / 120);
    expect(sim.heat[3]).toBeGreaterThan(0.475);
    expect(sim.heat[3]).toBeLessThan(0.525);
    sim.addHeat([3], 5);
    expect(sim.heat[3]).toBe(1);
  });

  it("scheduled heat lands when the wave arrives", () => {
    const sim = new FieldSim({ cols: 10, rows: 1 });
    sim.addHeat([9], 1, { originX: 0, originY: 0, speed: 10 });
    run(sim, 0.5);
    expect(sim.heat[9]).toBe(0);
    run(sim, 0.5);
    expect(sim.heat[9]).toBeGreaterThan(0.5);
  });

  it("actuator pushes pins down and they return", () => {
    const sim = new FieldSim({ cols: 21, rows: 21 });
    const rest = new Float32Array(441).fill(1);
    sim.setTargets(rest);
    sim.settle();
    sim.setActuator(10, 10, 6, 1);
    run(sim, 1);
    const centre = 10 * 21 + 10;
    expect(sim.height[centre]).toBeLessThan(0.3);
    expect(sim.height[0]).toBeCloseTo(1, 2);
    sim.releaseActuator();
    run(sim, 2.5);
    expect(sim.height[centre]).toBeCloseTo(1, 2);
    expect(sim.awake).toBe(false);
  });

  it("settle snaps to targets and applies pending schedules", () => {
    const sim = new FieldSim({ cols: 6, rows: 6 });
    const next = new Float32Array(36).map((_, i) => i * 0.1);
    sim.setTargets(next, { originX: 0, originY: 0, speed: 1 });
    sim.step(1 / 60);
    sim.settle();
    expect(Array.from(sim.height)).toEqual(Array.from(next));
    expect(sim.velocity.every((v) => v === 0)).toBe(true);
    expect(sim.awake).toBe(false);
  });

  it("superseded waves never leave heat landing before the final height", () => {
    const cols = 12;
    const rows = 10;
    const sim = new FieldSim({ cols, rows });
    // Origin far outside the grid: every pin arrives about 1 s later, so nothing lands before the last call.
    const schedule = { originX: -100, originY: 5, speed: 100 };
    const targets = [1, 2, 3].map((k) => new Float32Array(cols * rows).map((_, i) => k + (i % 7) * 0.05));
    targets.forEach((t, k) => {
      sim.setTargets(t, schedule);
      const cells = Array.from({ length: cols * rows }, (_, i) => i).filter((i) => (i + k) % 3 === 0);
      sim.addHeat(cells, 1, schedule);
      run(sim, 0.1);
    });
    const last = targets[2];
    let steps = 0;
    while (sim.awake && steps++ < 2000) {
      sim.step(1 / 60);
      for (let i = 0; i < sim.count; i++) {
        if (sim.heat[i] > 0) expect(sim.target[i]).toBe(last[i]);
      }
    }
    expect(sim.awake).toBe(false);
    for (let i = 0; i < sim.count; i++) expect(sim.height[i]).toBeCloseTo(last[i], 2);
  });

  it("times step(1/60) on 192x108", () => {
    const sim = new FieldSim({ cols: 192, rows: 108 });
    sim.setTargets(new Float32Array(sim.count).fill(1));
    sim.step(1 / 60);
    const runs = 20;
    const t0 = performance.now();
    for (let i = 0; i < runs; i++) sim.step(1 / 60);
    const ms = (performance.now() - t0) / runs;
    console.log(`FieldSim.step(1/60) 192x108: ${ms.toFixed(3)} ms`);
    expect(ms).toBeLessThan(20);
  });
});
