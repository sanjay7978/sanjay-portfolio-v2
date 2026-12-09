"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { nibbleDelayMs } from "@/lib/digest/spiral";
import styles from "./SplitFlap.module.css";

const CHARS = 64;

interface Cell {
  glyph: string;
  /** The glyph folding away during a flip; null before the first flip. */
  from: string | null;
  /** Counts this character's flips; keys the animated layers so each flip restarts. */
  flips: number;
}

interface SplitFlapProps {
  hex: string;
  /** performance.now() of the change that produced `hex`; the wave starts here. */
  changedAt: number;
  /** Centre-to-edge wave duration; 0 under reduced motion. */
  waveMs: number;
}

/**
 * The digest as eight groups of eight characters. A character turns only when the wave reaches
 * its four bits, from whatever it currently shows to the newest digest ("latest wins"), so rapid
 * typing never shows a stale or backward digit (D-037).
 */
export function SplitFlap({ hex, changedAt, waveMs }: SplitFlapProps) {
  const [cells, setCells] = useState<Cell[]>(() => Array.from(hex, (glyph) => ({ glyph, from: null, flips: 0 })));
  const target = useRef<string[]>(Array.from(hex));
  const shown = useRef<string[]>(Array.from(hex));
  const arriveAt = useRef(new Float64Array(CHARS));
  const frame = useRef(0);

  useEffect(() => {
    let pending = false;
    for (let k = 0; k < CHARS; k++) {
      if (hex[k] !== target.current[k]) {
        target.current[k] = hex[k];
        arriveAt.current[k] = changedAt + nibbleDelayMs(k, waveMs);
      }
      if (target.current[k] !== shown.current[k]) pending = true;
    }
    if (!pending) return;

    const tick = () => {
      const now = performance.now();
      const turned: number[] = [];
      let waiting = false;
      for (let k = 0; k < CHARS; k++) {
        if (shown.current[k] === target.current[k]) continue;
        if (now >= arriveAt.current[k]) turned.push(k);
        else waiting = true;
      }
      if (turned.length > 0) {
        const glyphs = turned.map((k) => target.current[k]);
        turned.forEach((k, n) => (shown.current[k] = glyphs[n]));
        setCells((previous) => {
          const next = previous.slice();
          turned.forEach((k, n) => {
            next[k] = { glyph: glyphs[n], from: previous[k].glyph, flips: previous[k].flips + 1 };
          });
          return next;
        });
      }
      frame.current = waiting ? requestAnimationFrame(tick) : 0;
    };

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  }, [hex, changedAt, waveMs]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const groups: ReactNode[] = [];
  for (let g = 0; g < 8; g++) {
    const group: ReactNode[] = [];
    for (let j = 0; j < 8; j++) {
      const k = g * 8 + j;
      const cell = cells[k];
      group.push(
        <span key={k} className={styles.cell}>
          {cell.from !== null && (
            <span key={`o${cell.flips}`} className={styles.old}>
              {cell.from}
            </span>
          )}
          <span key={`n${cell.flips}`} className={cell.flips > 0 ? styles.new : undefined} data-glyph="">
            {cell.glyph}
          </span>
        </span>,
      );
    }
    groups.push(
      <span key={g} className={styles.group}>
        {group}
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
