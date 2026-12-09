import { BufferAttribute, BufferGeometry } from "three";

/** Facet ids written to the `facet` attribute. */
export const FACET_SIDE = 0;
export const FACET_CHAMFER = 1;
export const FACET_TOP = 2;

export const PIN_WIDTH = 0.9;
export const PIN_DEPTH = 8;
export const CHAMFER_SIZE = 0.08;

type Vec3 = [number, number, number];

const FACE_DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/**
 * One machined pin: a square column whose top is at y = 0 and whose body runs down to
 * y = -PIN_DEPTH, with no bottom face. Non-indexed, flat normals. With `chamfer` the four top
 * edges get a 45 degree chamfer (18 triangles); without it the top is a plain square (10).
 */
export function createPinGeometry({ chamfer }: { chamfer: boolean }): BufferGeometry {
  const half = PIN_WIDTH / 2;
  const c = chamfer ? CHAMFER_SIZE : 0;
  const positions: number[] = [];
  const normals: number[] = [];
  const facets: number[] = [];

  // Pushes a quad as two triangles, wound so the geometric normal agrees with `outward`.
  function quad(a: Vec3, b: Vec3, d: Vec3, e: Vec3, outward: Vec3, facet: number): void {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = e[0] - a[0];
    const vy = e[1] - a[1];
    const vz = e[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const flip = nx * outward[0] + ny * outward[1] + nz * outward[2] < 0;
    const len = Math.hypot(nx, ny, nz);
    nx /= len;
    ny /= len;
    nz /= len;
    if (flip) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const order = flip ? [a, e, d, a, d, b] : [a, b, d, a, d, e];
    for (const p of order) {
      positions.push(p[0], p[1], p[2]);
      normals.push(nx, ny, nz);
      facets.push(facet);
    }
  }

  // Top face.
  const t = half - c;
  quad([-t, 0, -t], [t, 0, -t], [t, 0, t], [-t, 0, t], [0, 1, 0], FACET_TOP);

  for (const [nx, nz] of FACE_DIRECTIONS) {
    // Tangent along the face.
    const tx = -nz;
    const tz = nx;
    const edge = (inset: number, y: number, s: number): Vec3 => [
      nx * inset + tx * inset * s,
      y,
      nz * inset + tz * inset * s,
    ];
    // Side wall runs from the chamfer's lower edge (or the top edge) down to the bottom.
    const sideTop = -c;
    quad(
      [nx * half - tx * half, sideTop, nz * half - tz * half],
      [nx * half + tx * half, sideTop, nz * half + tz * half],
      [nx * half + tx * half, -PIN_DEPTH, nz * half + tz * half],
      [nx * half - tx * half, -PIN_DEPTH, nz * half - tz * half],
      [nx, 0, nz],
      FACET_SIDE,
    );
    if (chamfer) {
      const inner = edge(t, 0, -1);
      const inner2 = edge(t, 0, 1);
      quad(
        inner,
        inner2,
        [nx * half + tx * half, -c, nz * half + tz * half],
        [nx * half - tx * half, -c, nz * half - tz * half],
        [nx, 1, nz],
        FACET_CHAMFER,
      );
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geometry.setAttribute("facet", new BufferAttribute(new Float32Array(facets), 1));
  return geometry;
}
