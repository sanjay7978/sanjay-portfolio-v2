import type { IUniform, Material, WebGLProgramParametersWithUniforms } from "three";

/** Code inserted right after `#include <after>`. */
export interface ChunkInsert {
  after: string;
  code: string;
}

export interface MaterialPatch {
  /** Shared uniform objects: updating `.value` later updates the shader without a recompile. */
  uniforms: Record<string, IUniform>;
  vertexHeader?: string;
  fragmentHeader?: string;
  vertex?: ChunkInsert[];
  fragment?: ChunkInsert[];
  /** Must change whenever the patched source changes (for example a #define in a header). */
  cacheKey: string;
}

export interface ShaderSources {
  vertexShader: string;
  fragmentShader: string;
}

export function insertAfterChunk(source: string, chunk: string, code: string, stage: string): string {
  const token = `#include <${chunk}>`;
  const at = source.indexOf(token);
  if (at < 0) {
    throw new Error(`patchMaterial: chunk <${chunk}> not found in the ${stage} shader (three.js changed?)`);
  }
  const end = at + token.length;
  return `${source.slice(0, end)}\n${code}\n${source.slice(end)}`;
}

export function insertHeader(source: string, header: string, stage: string): string {
  const match = /void\s+main\s*\(\s*\)/.exec(source);
  if (!match) throw new Error(`patchMaterial: main() not found in the ${stage} shader`);
  return `${source.slice(0, match.index)}${header}\n${source.slice(match.index)}`;
}

/** Pure part of the patch: returns new sources, leaving the input untouched. */
export function transformShaders(sources: ShaderSources, patch: MaterialPatch): ShaderSources {
  let vertexShader = sources.vertexShader;
  let fragmentShader = sources.fragmentShader;
  if (patch.vertexHeader) vertexShader = insertHeader(vertexShader, patch.vertexHeader, "vertex");
  if (patch.fragmentHeader) fragmentShader = insertHeader(fragmentShader, patch.fragmentHeader, "fragment");
  for (const p of patch.vertex ?? []) vertexShader = insertAfterChunk(vertexShader, p.after, p.code, "vertex");
  for (const p of patch.fragment ?? []) fragmentShader = insertAfterChunk(fragmentShader, p.after, p.code, "fragment");
  return { vertexShader, fragmentShader };
}

/** Hooks a three.js material through onBeforeCompile. Throws at compile time if a chunk is missing. */
export function patchMaterial<T extends Material>(material: T, patch: MaterialPatch): T {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, patch.uniforms);
    const out = transformShaders(shader, patch);
    shader.vertexShader = out.vertexShader;
    shader.fragmentShader = out.fragmentShader;
  };
  material.customProgramCacheKey = () => patch.cacheKey;
  return material;
}
