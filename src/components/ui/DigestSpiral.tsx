import type { CSSProperties, ReactNode } from "react";
import { DIGEST_BITS, nearestNeighbourSpacing, spiralPoints, waveDelayMs } from "@/lib/digest/spiral";
import styles from "./DigestSpiral.module.css";

const POINTS = spiralPoints();
const DOT_RADIUS = nearestNeighbourSpacing() * 0.34;

interface DigestSpiralProps {
  bits: Uint8Array;
  flipped: ReadonlySet<number>;
  version: number;
  waveMs: number;
}

/**
 * The digest as 256 dots on a sunflower spiral, centre outward: filled for a 1-bit,
 * a ring for a 0-bit. The 2D form of the field (D-032) and the source of the mark (D-021).
 */
export function DigestSpiral({ bits, flipped, version, waveMs }: DigestSpiralProps) {
  const dots: ReactNode[] = [];
  for (let i = 0; i < DIGEST_BITS; i++) {
    const x = POINTS[i * 2];
    const y = POINTS[i * 2 + 1];
    const hot = flipped.has(i);
    const style = hot ? ({ "--d": `${Math.round(waveDelayMs(i, waveMs))}ms` } as CSSProperties) : undefined;
    dots.push(
      <g key={i} style={style}>
        <circle className={bits[i] === 1 ? styles.one : styles.zero} cx={x} cy={y} r={DOT_RADIUS} />
        {hot && <circle key={version} className={styles.heat} cx={x} cy={y} r={DOT_RADIUS * 1.4} />}
      </g>,
    );
  }
  return (
    <svg className={styles.spiral} viewBox="-1.08 -1.08 2.16 2.16" focusable="false">
      {dots}
    </svg>
  );
}
