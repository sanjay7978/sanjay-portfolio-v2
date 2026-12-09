import type { PerspectiveCamera } from "three";
import { digestRadiusCells } from "../field/sources/digest";

import { spring } from "@/design/motion";
import { SpringBank } from "../core/spring";
import { defaultAnchor, fitCamera, type Rect } from "./fit";
import type { Shot } from "./shots";

/** Extra room around the outermost bumps, whose Gaussian skirts spread past their centres. */
const RELIEF_FRAME_MARGIN = 1.12;

const DEG = Math.PI / 180;
// distance, elevation, azimuth, fov, offsetX, offsetY
const EPSILON = [0.01, 0.001, 0.001, 0.001, 0.05, 0.05];

export interface RetargetInput {
  shot: Shot;
  cols: number;
  rows: number;
  width: number;
  height: number;
  anchor?: Rect;
  /** Jump instead of springing (first fit, viewport resize). */
  snap: boolean;
}

/** Owns the camera pose: a fitted shot chased through the camera spring. */
export class CameraController {
  private readonly bank = new SpringBank([100, 32, 0, 30, 0, 0], spring.camera.omega, spring.camera.zeta, EPSILON);
  private width = 1;
  private height = 1;
  private initialised = false;

  constructor(private readonly camera: PerspectiveCamera) {}

  retarget(input: RetargetInput): void {
    const { shot, width, height } = input;
    // Frame the digest relief, not the whole field: the field runs on past the slot into the dark,
    // and each pin stays large enough to read as machined metal (Phase 1 art direction).
    const reliefHalf = digestRadiusCells(input.cols, input.rows) * RELIEF_FRAME_MARGIN;
    const fit = fitCamera({
      cols: input.cols,
      rows: input.rows,
      extent: { halfX: reliefHalf, halfZ: reliefHalf },
      shot,
      viewport: { width, height },
      anchor: input.anchor ?? defaultAnchor(width, height),
    });
    const t = this.bank.target;
    t[0] = fit.distance;
    t[1] = shot.elevation;
    t[2] = shot.azimuth;
    t[3] = shot.fov;
    t[4] = fit.offsetX;
    t[5] = fit.offsetY;
    this.width = width;
    this.height = height;
    if (input.snap || !this.initialised) {
      this.bank.snap();
      this.initialised = true;
    }
    this.apply();
  }

  /** Advances the spring; returns true while the camera is still moving. */
  update(dt: number): boolean {
    const moving = this.bank.step(dt);
    this.apply();
    return moving;
  }

  get moving(): boolean {
    return !this.bank.settled;
  }

  dispose(): void {
    this.camera.clearViewOffset();
  }

  private apply(): void {
    const [d, el, az, fov, ox, oy] = this.bank.value;
    const e = el * DEG;
    const a = az * DEG;
    const cam = this.camera;
    cam.position.set(d * Math.sin(a) * Math.cos(e), d * Math.sin(e), d * Math.cos(a) * Math.cos(e));
    cam.lookAt(0, 0, 0);
    cam.fov = fov;
    cam.aspect = this.width / this.height;
    cam.near = d * 0.2;
    cam.far = d * 4;
    cam.setViewOffset(this.width, this.height, ox, oy, this.width, this.height);
  }
}
