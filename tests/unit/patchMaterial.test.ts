import { describe, expect, it } from "vitest";
import { insertAfterChunk, insertHeader, transformShaders } from "@/webgl/core/patchMaterial";

const vertex = "uniform mat4 m;\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}";
const fragment = "void main() {\n#include <roughnessmap_fragment>\n}";

describe("patchMaterial transforms", () => {
  it("inserts code right after the named chunk", () => {
    const out = insertAfterChunk(vertex, "begin_vertex", "X;", "vertex");
    expect(out).toMatch(/#include <begin_vertex>\nX;\n+#include <project_vertex>/);
  });

  it("throws naming the missing chunk", () => {
    expect(() => insertAfterChunk(vertex, "nope_chunk", "X;", "vertex")).toThrow(/nope_chunk/);
  });

  it("puts headers before main()", () => {
    const out = insertHeader(vertex, "uniform float u;", "vertex");
    expect(out.indexOf("uniform float u;")).toBeLessThan(out.indexOf("void main"));
    expect(() => insertHeader("no entry", "x", "vertex")).toThrow(/main/);
  });

  it("transforms both stages without mutating the input", () => {
    const out = transformShaders(
      { vertexShader: vertex, fragmentShader: fragment },
      {
        uniforms: {},
        vertexHeader: "varying float vA;",
        fragmentHeader: "varying float vA;",
        vertex: [{ after: "begin_vertex", code: "vA = 1.0;" }],
        fragment: [{ after: "roughnessmap_fragment", code: "roughnessFactor = vA;" }],
        cacheKey: "k",
      },
    );
    expect(out.vertexShader).toContain("vA = 1.0;");
    expect(out.fragmentShader).toContain("roughnessFactor = vA;");
    expect(vertex).not.toContain("vA");
  });
});
