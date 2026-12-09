"use client";

const BORDER = 1.2;
const FRAME_TOP = -0.5;
const FLOOR_TOP = -8; // the pins' lower end
const FLOOR_THICKNESS = 3;

/**
 * The plinth: a frame around the field (top at y = -0.5, 1.2 wider on every side) and a floor
 * under it at the pins' lower end, so pins that sink below the frame are not buried in a block.
 */
export function Plinth({ cols, rows }: { cols: number; rows: number }) {
  const frameHeight = FRAME_TOP - FLOOR_TOP;
  const frameY = FRAME_TOP - frameHeight / 2;
  const sideX = cols / 2 + BORDER / 2;
  const sideZ = rows / 2 + BORDER / 2;
  const depth = rows + 2 * BORDER;
  const parts: Array<{ key: string; position: [number, number, number]; size: [number, number, number] }> = [
    { key: "left", position: [-sideX, frameY, 0], size: [BORDER, frameHeight, depth] },
    { key: "right", position: [sideX, frameY, 0], size: [BORDER, frameHeight, depth] },
    { key: "back", position: [0, frameY, -sideZ], size: [cols, frameHeight, BORDER] },
    { key: "front", position: [0, frameY, sideZ], size: [cols, frameHeight, BORDER] },
    {
      key: "floor",
      position: [0, FLOOR_TOP - FLOOR_THICKNESS / 2, 0],
      size: [cols + 2 * BORDER, FLOOR_THICKNESS, depth],
    },
  ];
  return (
    <group>
      {parts.map((p) => (
        <mesh key={p.key} position={p.position}>
          <boxGeometry args={p.size} />
          <meshPhysicalMaterial color={[0.02, 0.021, 0.024]} metalness={1} roughness={0.6} envMapIntensity={0.05} />
        </mesh>
      ))}
    </group>
  );
}
