import type { CSSProperties, ReactNode } from "react";
import { hexCharDelayMs } from "@/lib/digest/spiral";
import styles from "./SplitFlap.module.css";

interface SplitFlapProps {
  hex: string;
  previousHex: string | null;
  flipped: ReadonlySet<number>;
  version: number;
  /** Duration of the field's wave; each character turns when the wave reaches its four bits. */
  waveMs: number;
}

/** The digest as eight groups of eight characters. Only characters that changed turn over. */
export function SplitFlap({ hex, previousHex, flipped, version, waveMs }: SplitFlapProps) {
  const groups: ReactNode[] = [];
  for (let g = 0; g < 8; g++) {
    const cells: ReactNode[] = [];
    for (let j = 0; j < 8; j++) {
      const k = g * 8 + j;
      const current = hex[k];
      const previous = previousHex?.[k];
      const delay = previous !== undefined && previous !== current ? hexCharDelayMs(k, flipped, waveMs) : null;
      if (delay === null) {
        cells.push(
          <span key={k} className={styles.cell}>
            {current}
          </span>,
        );
      } else {
        cells.push(
          <span
            key={`${k}-${version}`}
            className={styles.cell}
            style={{ "--d": `${Math.round(delay)}ms` } as CSSProperties}
          >
            <span className={styles.old}>{previous}</span>
            <span className={styles.new}>{current}</span>
          </span>,
        );
      }
    }
    groups.push(
      <span key={g} className={styles.group}>
        {cells}
      </span>,
    );
  }

  return (
    <p className={styles.readout}>
      <span className="visually-hidden">{hex}</span>
      <span className={styles.chars} aria-hidden="true">
        {groups}
      </span>
    </p>
  );
}
