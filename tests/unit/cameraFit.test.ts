import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { defaultAnchor, fitCamera, type Rect } from "@/webgl/camera/fit";
import { SHOTS } from "@/webgl/camera/shots";

const DEG = Math.PI / 180;

/** Projects the field's bounding box through a real three.js camera; returns the pixel bounds. */
function projectBox(cols: number, rows: number, relief: number, shotName: "plan" | "raking", vw: number, vh: number, anchor: Rect) {
  const shot = SHOTS[shotName];
  const fit = fitCamera({ cols, rows, reliefHeight: relief, shot, viewport: { width: vw, height: vh }, anchor });
  const cam = new PerspectiveCamera(shot.fov, vw / vh, 1, 1e6);
  const e = shot.elevation * DEG;
  const a = shot.azimuth * DEG;
  cam.position.set(
    fit.distance * Math.sin(a) * Math.cos(e),
    fit.distance * Math.sin(e),
    fit.distance * Math.cos(a) * Math.cos(e),
  );
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  cam.setViewOffset(vw, vh, fit.offsetX, fit.offsetY, vw, vh);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const v = new Vector3();
  for (const sx of [-1, 1]) {
    for (const y of [0, relief]) {
      for (const sz of [-1, 1]) {
        v.set((sx * cols) / 2, y, (sz * rows) / 2).project(cam);
        const px = ((v.x + 1) / 2) * vw;
        const py = ((1 - v.y) / 2) * vh;
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

describe("fitCamera", () => {
  const cases: Array<[string, "plan" | "raking", number, number, Rect]> = [
    ["raking landscape right 55%", "raking", 1440, 900, defaultAnchor(1440, 900)],
    ["plan landscape custom anchor", "plan", 1280, 720, { x: 700, y: 80, width: 520, height: 520 }],
    ["raking portrait", "raking", 390, 844, defaultAnchor(390, 844)],
  ];

  for (const [name, shot, vw, vh, anchor] of cases) {
    it(`fits the box inside the anchor and centres it: ${name}`, () => {
      const b = projectBox(192, 108, 3, shot, vw, vh, anchor);
      const m = 0.06;
      expect(b.minX).toBeGreaterThanOrEqual(anchor.x + anchor.width * m - 0.5);
      expect(b.maxX).toBeLessThanOrEqual(anchor.x + anchor.width * (1 - m) + 0.5);
      expect(b.minY).toBeGreaterThanOrEqual(anchor.y + anchor.height * m - 0.5);
      expect(b.maxY).toBeLessThanOrEqual(anchor.y + anchor.height * (1 - m) + 0.5);
      expect((b.minX + b.maxX) / 2).toBeCloseTo(anchor.x + anchor.width / 2, 0);
      expect((b.minY + b.maxY) / 2).toBeCloseTo(anchor.y + anchor.height / 2, 0);
      // Tight in at least one axis.
      const fillX = (b.maxX - b.minX) / anchor.width;
      const fillY = (b.maxY - b.minY) / anchor.height;
      expect(Math.max(fillX, fillY)).toBeGreaterThan(0.87);
    });
  }

  it("default anchor is the right 55% on landscape and the full viewport on portrait", () => {
    expect(defaultAnchor(1000, 500)).toEqual({ x: 450, y: 0, width: 550, height: 500 });
    expect(defaultAnchor(400, 800)).toEqual({ x: 0, y: 0, width: 400, height: 800 });
  });
});
