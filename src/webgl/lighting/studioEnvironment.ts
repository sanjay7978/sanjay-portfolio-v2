import {
  Color,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector3,
  type Texture,
  type WebGLRenderer,
} from "three";

/** World direction toward the key light (high, back-left). Feeds the heightfield shadows. */
// Low (about 28°) from the front-left: pin sides and cast shadows carve the domes, since every
// pin top is flat and cannot show the relief's slope by itself.
export const KEY_LIGHT_DIRECTION = new Vector3(-0.82, 0.48, 0.32).normalize();
const RIM_LIGHT_DIRECTION = new Vector3(0.1, 0.35, -1).normalize();
const LIGHT_DISTANCE = 400;

interface Panel {
  size: [number, number];
  position: [number, number, number];
  /** Linear colour; values above 1 are HDR. */
  rgb: [number, number, number];
  intensity: number;
}

// Emissive rectangles in a black room: a long key strip, a dim overhead panel, a rim strip, a faint side card.
// Placed for what each surface reflects toward a camera at about 32° elevation: the key strip
// matches the key light; a high front strip lights the chamfers that face the camera; the
// overhead panel stays dim so flat tops read dark, not uniformly grey.
const PANELS: Panel[] = [
  { size: [34, 6], position: [-33, 19, 13], rgb: [1, 0.93, 0.85], intensity: 9 },
  { size: [40, 4], position: [0, 30, 22], rgb: [1, 0.97, 0.94], intensity: 8 },
  // Near black: in the overhead Plan shot flat tops mirror this panel straight into the camera.
  { size: [40, 40], position: [0, 34, 0], rgb: [0.9, 0.95, 1], intensity: 0.05 },
  { size: [40, 3], position: [0, 4, -30], rgb: [0.86, 0.9, 1], intensity: 6 },
  { size: [16, 8], position: [30, 6, 8], rgb: [1, 1, 1], intensity: 1 },
];

export interface StudioLighting {
  /** Points the key light toward direction (uniform-level change: no recompile). */
  setKeyDirection(direction: Vector3): void;
  dispose(): void;
}

/**
 * Builds the studio: bakes the emissive-rectangle room into scene.environment once (PMREM) and adds
 * the key and rim directional lights (no shadow maps). dispose() removes and frees everything.
 */
export function createStudioLighting(renderer: WebGLRenderer, scene: Scene): StudioLighting {
  const room = new Scene();
  room.background = new Color(0, 0, 0);
  const geometries: PlaneGeometry[] = [];
  const materials: MeshBasicMaterial[] = [];
  for (const p of PANELS) {
    const geometry = new PlaneGeometry(p.size[0], p.size[1]);
    const material = new MeshBasicMaterial({ side: DoubleSide });
    material.color.setRGB(p.rgb[0], p.rgb[1], p.rgb[2]).multiplyScalar(p.intensity);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...p.position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
    geometries.push(geometry);
    materials.push(material);
  }

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.04);
  const previous: Texture | null = scene.environment;
  scene.environment = target.texture;

  const key = new DirectionalLight(0xffffff, 3.2);
  key.color.setRGB(1, 0.92, 0.84);
  key.position.copy(KEY_LIGHT_DIRECTION).multiplyScalar(LIGHT_DISTANCE);
  const rim = new DirectionalLight(0xffffff, 1.2);
  rim.color.setRGB(0.86, 0.9, 1);
  rim.position.copy(RIM_LIGHT_DIRECTION).multiplyScalar(LIGHT_DISTANCE);
  scene.add(key, rim);

  return {
    setKeyDirection(direction) {
      key.position.copy(direction).multiplyScalar(LIGHT_DISTANCE);
    },
    dispose() {
      scene.remove(key, rim);
      key.dispose();
      rim.dispose();
      if (scene.environment === target.texture) scene.environment = previous;
      target.dispose();
      generator.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      room.clear();
    },
  };
}
