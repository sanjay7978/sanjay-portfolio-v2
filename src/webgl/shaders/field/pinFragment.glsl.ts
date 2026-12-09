/**
 * Pin fragment patches. Hooks: color_fragment, roughnessmap_fragment, fog_fragment,
 * lights_fragment_end, aomap_fragment (three.js meshphysical fragment shader).
 * SHADOW_STEPS is defined by pinFragmentHeader(steps) and is fixed for the material's life.
 */
export function pinFragmentHeader(shadowSteps: number): string {
  return /* glsl */ `
#define SHADOW_STEPS ${Math.max(1, Math.floor(shadowSteps))}
#define FACET_CHAMFER_ID 1
#define FACET_TOP_ID 2
uniform highp sampler2D uHeight;
uniform vec2 uGrid;
uniform vec3 uLightDir;
uniform vec2 uPool;
uniform vec3 uVoid;
uniform vec3 uHeatColor;
varying float vHeat;
varying float vFacet;
varying vec3 vFieldPos;
varying vec2 vCell;
varying vec3 vFieldNormal;

const float PLINTH_TOP = -0.5;
const float SHADOW_STEP_LENGTH = 0.9;
const float SHADOW_FLOOR = 0.06;
const float GAP_OCCLUSION = 0.88;
// Light outside the pool falls to this fraction: the studio lights the relief, not the whole bed.
const float POOL_FLOOR = 0.0;
const float CAVITY_FLOOR = 0.6;
const float CAVITY_STRENGTH = 0.15;

// Top height of the pin at a cell; outside the field it is the plinth.
float heightAt(ivec2 c) {
  ivec2 size = ivec2(uGrid);
  if (c.x < 0 || c.y < 0 || c.x >= size.x || c.y >= size.y) return PLINTH_TOP;
  return texelFetch(uHeight, c, 0).r;
}

// Indirect-light occlusion: side walls darken where the neighbour they face is taller,
// tops darken slightly with taller neighbours.
float heightfieldOcclusion(int facetId) {
  ivec2 cell = ivec2(vCell + 0.5);
  float y = vFieldPos.y;
  if (facetId == 0) {
    ivec2 dir = abs(vFieldNormal.x) > abs(vFieldNormal.z)
      ? ivec2(int(sign(vFieldNormal.x)), 0)
      : ivec2(0, int(sign(vFieldNormal.z)));
    float depth = heightAt(cell + dir) - y;
    return 1.0 - GAP_OCCLUSION * smoothstep(-0.1, 1.5, depth);
  }
  float cavity = 0.0;
  cavity += smoothstep(0.0, 3.0, heightAt(cell + ivec2(1, 0)) - y);
  cavity += smoothstep(0.0, 3.0, heightAt(cell + ivec2(-1, 0)) - y);
  cavity += smoothstep(0.0, 3.0, heightAt(cell + ivec2(0, 1)) - y);
  cavity += smoothstep(0.0, 3.0, heightAt(cell + ivec2(0, -1)) - y);
  return max(CAVITY_FLOOR, 1.0 - CAVITY_STRENGTH * cavity);
}

// Soft heightfield shadow: march toward the key light and accumulate how far a taller pin top
// stands above the ray. Returns 0 (lit) to 1 (shadowed).
float heightfieldShadow() {
  ivec2 own = ivec2(vCell + 0.5);
  ivec2 size = ivec2(uGrid);
  vec2 centre = (uGrid - 1.0) * 0.5;
  vec3 p = vFieldPos + vFieldNormal * 0.02;
  float occ = 0.0;
  for (int i = 1; i <= SHADOW_STEPS; i++) {
    vec3 q = p + uLightDir * (SHADOW_STEP_LENGTH * float(i));
    ivec2 c = ivec2(floor(q.xz + centre + 0.5));
    if (c == own) continue;
    if (c.x < 0 || c.y < 0 || c.x >= size.x || c.y >= size.y) continue;
    float top = texelFetch(uHeight, c, 0).r;
    occ = max(occ, smoothstep(0.0, 0.5, top - q.y));
  }
  return occ;
}
`;
}

export const pinRoughness = /* glsl */ `
int facetId = int(vFacet + 0.5);
roughnessFactor = facetId == FACET_TOP_ID ? 0.2 : (facetId == FACET_CHAMFER_ID ? 0.08 : 0.45);
`;

// A pin that just changed state takes the anodized Heat Blue tint in its reflectance, then cools
// back to titanium as its heat halves every 220 ms. Reflective, not emissive: it shows only where
// light catches the metal.
export const pinHeat = /* glsl */ `
diffuseColor.rgb = mix(diffuseColor.rgb, uHeatColor, clamp(vHeat, 0.0, 1.0) * 0.85);
`;

export const pinShadow = /* glsl */ `
float pinShadowScale = mix(1.0, SHADOW_FLOOR, heightfieldShadow());
reflectedLight.directDiffuse *= pinShadowScale;
reflectedLight.directSpecular *= pinShadowScale;
`;

// Last step, after tone mapping and colour-space conversion: outside the pool the pins become the
// page's obsidian, so the bed has no visible edge.
export const pinVoid = /* glsl */ `
gl_FragColor.rgb = mix(uVoid, gl_FragColor.rgb, pinPool);
`;

export const pinOcclusion = /* glsl */ `
float pinOcclusion = heightfieldOcclusion(facetId);
reflectedLight.indirectDiffuse *= pinOcclusion;
reflectedLight.indirectSpecular *= pinOcclusion;
// The pool also fades over the outer four rows and columns, so the bed never shows an end face.
vec2 pinEdge = (uGrid - 1.0) * 0.5 - abs(vCell - (uGrid - 1.0) * 0.5);
float pinEdgeFade = smoothstep(0.0, 4.0, min(pinEdge.x, pinEdge.y));
float pinPool = mix(POOL_FLOOR, 1.0, (1.0 - smoothstep(uPool.x, uPool.y, length(vFieldPos.xz))) * pinEdgeFade);
reflectedLight.directDiffuse *= pinPool;
reflectedLight.directSpecular *= pinPool;
reflectedLight.indirectDiffuse *= pinPool;
reflectedLight.indirectSpecular *= pinPool;
`;
