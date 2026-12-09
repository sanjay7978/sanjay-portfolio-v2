import type { CSSProperties, ReactNode } from "react";
import { DIGEST_BITS, nearestNeighbourSpacing, spiralPoints, waveDelayMs } from "@/lib/digest/spiral";
import styles from "./DigestSpiral.module.css";

const POINTS = spiralPoints();
const DOT_RADIUS = nearestNeighbourSpacing() * 0.34;

interface DigestSpiralProps {
  bits: Uint8Array;
  /** For each bit, the digest version that last flipped it (0 = never); keys its heat flare. */
  heatVersions: Uint32Array;
  /** Centre-to-edge wave duration; 0 under reduced motion. */
  waveMs: number;
  /** True once the 3D field is on screen. */
  hidden: boolean;
}

/**
 * The digest as 256 dots on a sunflower spiral, centre outward: filled for a 1-bit, a ring for
 * a 0-bit. The 2D form of the field (D-032). Every dot has a fixed wave delay set by its radius,
 * so interrupted waves resolve to the latest digest without overtaking (D-037).
 */
export function DigestSpiral({ bits, heatVersions, waveMs, hidden }: DigestSpiralProps) {
  const dots: ReactNode[] = [];
  for (let i = 0; i < DIGEST_BITS; i++) {
    const x = POINTS[i * 2];
    const y = POINTS[i * 2 + 1];
    const style = { "--d": `${Math.round(waveDelayMs(i, waveMs))}ms` } as CSSProperties;
    dots.push(
      <g key={i} style={style}>
        <circle className={bits[i] === 1 ? styles.one : styles.zero} cx={x} cy={y} r={DOT_RADIUS} />
        {heatVersions[i] > 0 && (
          <circle key={heatVersions[i]} className={styles.heat} cx={x} cy={y} r={DOT_RADIUS * 1.4} />
        )}
      </g>,
    );
  }
  return (
    <svg
      className={hidden ? `${styles.spiral} ${styles.hidden}` : styles.spiral}
      viewBox="-1.08 -1.08 2.16 2.16"
      focusable="false"
      aria-hidden="true"
    >
      {dots}
    </svg>
  );
}
