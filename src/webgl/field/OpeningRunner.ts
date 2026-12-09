import { Vector3 } from "three";
import type { Shot } from "../camera/shots";
import { SHOTS } from "../camera/shots";
import { KEY_LIGHT_DIRECTION } from "../lighting/studioEnvironment";
import type { FieldSim, WaveSchedule } from "./FieldSim";
import { OPENING, START_LIGHT_DIRECTION, blendDirection, lightMixAt, phaseAt } from "./opening";
import { renderDigest, type DigestLayout } from "./sources/digest";

export interface OpeningDeps {
  sim: FieldSim;
  layout: DigestLayout;
  /** The shot the opening lands on (Raking, or the ?shot= override). */
  finalShot: Shot;
  /** Bits of the digest currently in the store, or null before one exists. */
  getBits: () => Uint8Array | null;
  setShot: (shot: Shot, snap: boolean) => void;
  setLight: (direction: Vector3) => void;
  /** The sim changed outside step(): re-upload the texture. */
  markDirty: () => void;
}

/** Plays the opening once, driven by tick() from the frame loop; finish() jumps to the final state. */
export class OpeningRunner {
  private running = false;
  private startedAt = -1;
  private firstBit = false;
  private wave = false;
  private camera = false;
  private readonly buffer: Float32Array;
  private readonly start = new Vector3(...START_LIGHT_DIRECTION).normalize();
  private readonly scratch = new Vector3();

  constructor(private readonly deps: OpeningDeps) {
    this.buffer = new Float32Array(deps.sim.count);
  }

  get active(): boolean {
    return this.running;
  }

  /** Puts the scene in its t = 0 state: flat field, Plan camera, high frontal light. */
  begin(): void {
    const { sim } = this.deps;
    this.buffer.fill(0);
    sim.setTargets(this.buffer);
    sim.settle();
    this.deps.setShot(SHOTS.plan, true);
    this.deps.setLight(this.start);
    this.deps.markDirty();
    this.running = true;
    this.startedAt = -1;
    this.firstBit = this.wave = this.camera = false;
  }

  /** Advances the timeline; returns true while it is still playing. */
  tick(nowMs: number): boolean {
    if (!this.running) return false;
    if (this.startedAt < 0) this.startedAt = nowMs;
    const t = nowMs - this.startedAt;
    const phase = phaseAt(t);
    const { sim, layout } = this.deps;

    if (phase.firstBit && !this.firstBit) {
      this.firstBit = true;
      const index = Math.round(layout.centerY) * sim.cols + Math.round(layout.centerX);
      this.buffer.fill(0);
      this.buffer[index] = OPENING.firstBitHeight;
      sim.setTargets(this.buffer);
    }
    if (phase.wave && !this.wave) {
      this.wave = true;
      const bits = this.deps.getBits();
      if (bits) renderDigest(layout, bits, this.buffer);
      const schedule: WaveSchedule = {
        originX: layout.centerX,
        originY: layout.centerY,
        speed: layout.radiusCells / (OPENING.waveMs / 1000),
        jitter: OPENING.waveJitter,
      };
      sim.setTargets(this.buffer, schedule);
    }
    if (phase.camera && !this.camera) {
      this.camera = true;
      this.deps.setShot(this.deps.finalShot, false);
    }
    if (t >= OPENING.lightStart) {
      blendDirection(this.scratch, this.start, KEY_LIGHT_DIRECTION, lightMixAt(t));
      this.deps.setLight(this.scratch);
    }
    if (phase.done) {
      this.running = false;
      this.deps.setLight(KEY_LIGHT_DIRECTION);
    }
    return this.running;
  }

  /** Shows the final state now: the current digest's relief, Raking, the key light at rest. */
  finish(): void {
    this.running = false;
    const { sim, layout } = this.deps;
    const bits = this.deps.getBits();
    if (bits) renderDigest(layout, bits, this.buffer);
    else this.buffer.fill(0);
    sim.setTargets(this.buffer);
    sim.settle();
    this.deps.setShot(this.deps.finalShot, true);
    this.deps.setLight(KEY_LIGHT_DIRECTION);
    this.deps.markDirty();
  }
}
