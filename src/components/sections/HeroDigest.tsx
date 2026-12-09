"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { DigestSpiral } from "@/components/ui/DigestSpiral";
import { SplitFlap } from "@/components/ui/SplitFlap";
import { duration } from "@/design/motion";
import { countOnes, diffBits, sha256, toBits, toHex } from "@/lib/crypto/sha256";
import { experienceStore } from "@/state/store";
import styles from "./HeroDigest.module.css";

/** Screen readers hear the counter at most this often while someone types. */
const ANNOUNCE_EVERY_MS = 1500;

interface Digest {
  hex: string;
  previousHex: string | null;
  bits: Uint8Array;
  flipped: number[];
  version: number;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

const subscribeNoop = () => () => {};

export function HeroDigest({ seed, seedHex }: { seed: string; seedHex: string }) {
  const initial = useMemo<Digest>(
    () => ({ hex: seedHex, previousHex: null, bits: toBits(hexToBytes(seedHex)), flipped: [], version: 0 }),
    [seedHex],
  );
  const [text, setText] = useState(seed);
  const [digest, setDigest] = useState<Digest>(initial);
  const [announcement, setAnnouncement] = useState("");
  // False during server rendering and before hydration: the field stays read-only until it can hash.
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const latest = useRef(initial);
  const sequence = useRef(0);
  const lastAnnounceAt = useRef(0);
  const announceTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    experienceStore.getState().setDigest({
      input: seed,
      hex: initial.hex,
      bits: initial.bits,
      flipped: [],
      version: 0,
      changedAt: performance.now(),
    });
    return () => window.clearTimeout(announceTimer.current);
  }, [seed, initial]);

  function announce(message: string) {
    window.clearTimeout(announceTimer.current);
    const wait = Math.max(0, lastAnnounceAt.current + ANNOUNCE_EVERY_MS - performance.now());
    announceTimer.current = window.setTimeout(() => {
      lastAnnounceAt.current = performance.now();
      setAnnouncement(message);
    }, wait);
  }

  function update(nextText: string) {
    setText(nextText);
    const input = nextText.length > 0 ? nextText : seed;
    const id = ++sequence.current;
    void sha256(input).then((bytes) => {
      if (id !== sequence.current) return; // a newer keystroke already started
      const previous = latest.current;
      const hex = toHex(bytes);
      if (hex === previous.hex) return;
      const bits = toBits(bytes);
      const flipped = diffBits(previous.bits, bits);
      const next: Digest = { hex, previousHex: previous.hex, bits, flipped, version: previous.version + 1 };
      latest.current = next;
      setDigest(next);
      experienceStore.getState().setDigest({
        input,
        hex,
        bits,
        flipped,
        version: next.version,
        changedAt: performance.now(),
      });
      announce(`${flipped.length} of 256 bits changed.`);
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && text !== seed) {
      event.preventDefault();
      update(seed);
    }
  }

  const flippedSet = useMemo(() => new Set(digest.flipped), [digest]);
  const changed = digest.version > 0;

  return (
    <>
      <figure className={styles.figure} aria-hidden="true">
        <DigestSpiral bits={digest.bits} flipped={flippedSet} version={digest.version} waveMs={duration.wave} />
      </figure>

      <div className={styles.panel}>
        <label htmlFor="digest-input" className={styles.label}>
          Type anything to hash it
        </label>
        <input
          id="digest-input"
          className={styles.input}
          value={text}
          onChange={(event) => update(event.target.value)}
          onKeyDown={onKeyDown}
          readOnly={!hydrated}
          maxLength={512}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby="digest-help"
        />
        <p id="digest-help" className={styles.help}>
          SHA-256, computed in your browser. Nothing you type leaves this page.
        </p>
        <SplitFlap
          hex={digest.hex}
          previousHex={digest.previousHex}
          flipped={flippedSet}
          version={digest.version}
          waveMs={duration.wave}
        />
        <p className={styles.count}>
          {changed
            ? `${digest.flipped.length} of 256 bits changed`
            : `${countOnes(digest.bits)} of 256 bits set`}
        </p>
        {changed && (
          <p className={styles.note}>
            Change one character and about half of the bits flip. That is why a hash can prove a file has not
            changed.
          </p>
        )}
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  );
}
