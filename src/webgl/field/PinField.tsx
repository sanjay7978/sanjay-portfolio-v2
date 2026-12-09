"use client";

/* eslint-disable react-hooks/set-state-in-effect -- GPU resources are created in effects (strict-mode safe) and published through state */

import { useEffect, useState, type RefObject } from "react";
import { DataTexture, FloatType, InstancedMesh, NearestFilter, RGFormat, type Vector3 } from "three";
import { TIERS, type TierId } from "../core/quality";
import type { FieldSim } from "./FieldSim";
import { createPinGeometry } from "./pinGeometry";
import { createPinMaterial } from "./pinMaterial";
import { digestRadiusCells } from "./sources/digest";

/** The GPU side of the field: an instanced mesh fed by one height/heat texture. */
export interface PinFieldHandle {
  mesh: InstancedMesh;
  /** Copies sim height and heat into the texture. Call only on frames where the sim moved. */
  upload(): void;
  /** Sets the light direction the heightfield shadows march along (uniform only). */
  setLightDirection(direction: Vector3): void;
  dispose(): void;
}

export function buildPinField(sim: FieldSim, tier: TierId, lightDir: Vector3): PinFieldHandle {
  const { cols, rows, count } = sim;
  const buffer = new Float32Array(count * 2);
  const texture = new DataTexture(buffer, cols, rows, RGFormat, FloatType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;

  const geometry = createPinGeometry({ chamfer: TIERS[tier].chamfer });
  const { material, uniforms } = createPinMaterial({
    shadowSteps: TIERS[tier].shadowSteps,
    cols,
    rows,
    lightDir,
    height: texture,
    poolRadius: digestRadiusCells(cols, rows),
  });

  const mesh = new InstancedMesh(geometry, material, count);
  const matrices = mesh.instanceMatrix.array as Float32Array;
  for (let i = 0; i < count; i++) {
    const o = i * 16;
    matrices[o] = 1;
    matrices[o + 5] = 1;
    matrices[o + 10] = 1;
    matrices[o + 15] = 1;
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;

  const upload = (): void => {
    const { height, heat } = sim;
    for (let i = 0, j = 0; i < count; i++, j += 2) {
      buffer[j] = height[i];
      buffer[j + 1] = heat[i];
    }
    texture.needsUpdate = true;
  };
  upload();

  return {
    mesh,
    upload,
    setLightDirection(direction) {
      uniforms.uLightDir.value.copy(direction).normalize();
    },
    dispose() {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}

export function PinField({
  sim,
  tier,
  lightDir,
  handleRef,
  onBuilt,
}: {
  sim: FieldSim;
  tier: TierId;
  lightDir: Vector3;
  handleRef: RefObject<PinFieldHandle | null>;
  onBuilt: () => void;
}) {
  const [mesh, setMesh] = useState<InstancedMesh | null>(null);

  useEffect(() => {
    const handle = buildPinField(sim, tier, lightDir);
    handleRef.current = handle;
    setMesh(handle.mesh);
    return () => {
      handleRef.current = null;
      handle.dispose();
      setMesh(null);
    };
  }, [sim, tier, lightDir, handleRef]);

  // Report only after React has attached the mesh to the scene.
  useEffect(() => {
    if (mesh) onBuilt();
  }, [mesh, onBuilt]);

  return mesh ? <primitive object={mesh} /> : null;
}
