/**
 * Pin vertex patch. Hooks: begin_vertex (three.js meshphysical vertex shader).
 * Position comes from gl_InstanceID; the height texture holds R = height, G = heat.
 */
export const pinVertexHeader = /* glsl */ `
uniform highp sampler2D uHeight;
uniform vec2 uGrid;
attribute float facet;
varying float vHeat;
varying float vFacet;
varying vec3 vFieldPos;
varying vec2 vCell;
varying vec3 vFieldNormal;
`;

export const pinVertexBegin = /* glsl */ `
int pinCols = int(uGrid.x);
ivec2 pinCell = ivec2(gl_InstanceID % pinCols, gl_InstanceID / pinCols);
vec2 pinState = texelFetch(uHeight, pinCell, 0).rg;
transformed.x += float(pinCell.x) - (uGrid.x - 1.0) * 0.5;
transformed.z += float(pinCell.y) - (uGrid.y - 1.0) * 0.5;
transformed.y += pinState.x;
vHeat = pinState.y;
vFacet = facet;
vFieldPos = transformed;
vCell = vec2(pinCell);
vFieldNormal = normal;
`;
