import { Color, MeshPhysicalMaterial, Vector2, Vector3, type DataTexture, type IUniform } from "three";
import { color } from "@/design/tokens";
import { patchMaterial } from "../core/patchMaterial";
import {
  pinFragmentHeader,
  pinHeat,
  pinOcclusion,
  pinRoughness,
  pinShadow,
  pinVoid,
} from "../shaders/field/pinFragment.glsl";
import { pinVertexBegin, pinVertexHeader } from "../shaders/field/pinVertex.glsl";

export interface PinMaterialUniforms {
  uHeight: IUniform<DataTexture | null>;
  uGrid: IUniform<Vector2>;
  uLightDir: IUniform<Vector3>;
  /** Light pool: full light inside x, falling to the floor at y (pin units from the centre). */
  uPool: IUniform<Vector2>;
  uVoid: IUniform<Vector3>;
  /** Heat tint in linear space: the Heat Blue token. */
  uHeatColor: IUniform<Color>;
}

/** Raw sRGB components of a #rrggbb token (three.js Color would convert them to linear). */
function srgbComponents(hex: string): Vector3 {
  const n = Number.parseInt(hex.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Titanium pin material with heightfield shading. SHADOW_STEPS is fixed for its life. */
export function createPinMaterial(opts: {
  shadowSteps: number;
  cols: number;
  rows: number;
  lightDir: Vector3;
  height: DataTexture;
  /** Radius of the lit pool in pin units (the digest relief). */
  poolRadius: number;
}): { material: MeshPhysicalMaterial; uniforms: PinMaterialUniforms } {
  const material = new MeshPhysicalMaterial({
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 0.85,
  });
  // Linear-space titanium (set through components, not as an sRGB hex).
  material.color = new Color().setRGB(0.55, 0.53, 0.5);

  const uniforms: PinMaterialUniforms = {
    uHeight: { value: opts.height },
    uGrid: { value: new Vector2(opts.cols, opts.rows) },
    uLightDir: { value: opts.lightDir.clone().normalize() },
    // Full light to just past the outermost bumps' skirts, then a short fall into obsidian.
    uPool: { value: new Vector2(opts.poolRadius * 1.06, opts.poolRadius * 1.32) },
    // The page's obsidian in output (sRGB) space: unlit pins dissolve into it, so the field has no edge.
    uVoid: { value: srgbComponents(color.obsidian) },
    // Color() converts the sRGB token to the linear working space the material uses.
    uHeatColor: { value: new Color(color.heatBlue) },
  };

  patchMaterial(material, {
    uniforms: { ...uniforms },
    vertexHeader: pinVertexHeader,
    fragmentHeader: pinFragmentHeader(opts.shadowSteps),
    vertex: [{ after: "begin_vertex", code: pinVertexBegin }],
    fragment: [
      { after: "roughnessmap_fragment", code: pinRoughness },
      { after: "color_fragment", code: pinHeat },
      { after: "lights_fragment_end", code: pinShadow },
      { after: "aomap_fragment", code: pinOcclusion },
      { after: "fog_fragment", code: pinVoid },
    ],
    cacheKey: `bitfield-pin-s${opts.shadowSteps}`,
  });
  return { material, uniforms };
}
