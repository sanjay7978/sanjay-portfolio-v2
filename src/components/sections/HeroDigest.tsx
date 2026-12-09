"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { DigestSpiral } from "@/components/ui/DigestSpiral";
import { SplitFlap } from "@/components/ui/SplitFlap";
import { duration } from "@/design/motion";
import { countOnes, diffBits, sha256, toBits, toHex } from "@/lib/crypto/sha256";
import { isSingleCharEdit } from "@/lib/digest/edits";
import { experienceStore } from "@/state/store";
import { useSceneAnchor } from "@/state/useSceneAnchor";
import styles from "./HeroDigest.module.css";

/** Screen readers hear the result at most this often while someone types. */
const ANNOUNCE_EVERY_MS = 1500;

const COPY = {
  label: "Change one character, or type anything",
  help: "SHA-256, computed in your browser. Nothing you type leaves this page.",
  check: "To check a file, compare its hash with a trusted copy. Any change flips about half the bits.",
  empty: "That is the hash of an empty input.",
  captionDots: "Each dot is one bit of the hash, from the centre out: filled for 1, a ring for 0.",
  captionField: "Each pin is one bit of the hash, from the centre out: raised for 1, sunk for 0.",
} as const;

interface DigestView {
  /** Exactly the text that was hashed. */
  input: string;
  previousInput: string;
  hex: string;
  bits: Uint8Array;
  flippedCount: number;
  version: number;
  changedAt: number;
  /** Per bit, the version that last flipped it. */
  heatVersions: Uint32Array;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function describe(view: DigestView, seed: string) {
  const ones = countOnes(view.bits);
  if (view.input === seed) {
    return {
      result: `${ones} of 256 bits are 1`,
      note: "",
      spoken: view.version === 0 ? "" : `Back to ${seed}. ${ones} of 256 bits are 1.`,
    };
  }
  const result = isSingleCharEdit(view.previousInput, view.input)
    ? `One character changed ${view.flippedCount} of 256 bits`
    : `${view.flippedCount} of 256 bits changed`;
  const note = view.input === "" ? COPY.empty : COPY.check;
  return { result, note, spoken: view.input === "" ? `${result}. ${COPY.empty}` : `${result}.` };
}

const subscribeNoop = () => () => {};
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getWebgl = () => experienceStore.getState().webgl;

export function HeroDigest({ seed, seedHex }: { seed: string; seedHex: string }) {
  const initial = useMemo<DigestView>(
    () => ({
      input: seed,
      previousInput: seed,
      hex: seedHex,
      bits: toBits(hexToBytes(seedHex)),
      flippedCount: 0,
      version: 0,
      changedAt: 0,
      heatVersions: new Uint32Array(256),
    }),
    [seed, seedHex],
  );
  const [text, setText] = useState(seed);
  const [view, setView] = useState<DigestView>(initial);
  const [announcement, setAnnouncement] = useState("");

  // False during server rendering and before hydration: the field stays read-only until it can hash.
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const webgl = useSyncExternalStore(experienceStore.subscribe, getWebgl, () => "pending" as const);

  const slotRef = useRef<HTMLDivElement>(null);
  useSceneAnchor("heroFigure", slotRef);

  const latest = useRef(initial);
  const sequence = useRef(0);
  const alive = useRef(false);
  const lastAnnounceAt = useRef(0);
  const announceTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    alive.current = true;
    experienceStore.getState().setDigest({
      input: seed,
      hex: initial.hex,
      bits: initial.bits,
      flipped: [],
      version: 0,
      changedAt: performance.now(),
    });
    return () => {
      // Discard hashes still in flight so they never publish after this hero is gone.
      alive.current = false;
      window.clearTimeout(announceTimer.current);
    };
  }, [seed, initial]);

  function announce(message: string) {
    if (!message) return;
    window.clearTimeout(announceTimer.current);
    const wait = Math.max(0, lastAnnounceAt.current + ANNOUNCE_EVERY_MS - performance.now());
    announceTimer.current = window.setTimeout(() => {
      lastAnnounceAt.current = performance.now();
      setAnnouncement(message);
    }, wait);
  }

  function update(nextText: string) {
    setText(nextText);
    const id = ++sequence.current;
    void sha256(nextText).then((bytes) => {
      if (!alive.current || id !== sequence.current) return;
      const previous = latest.current;
      const hex = toHex(bytes);
      if (hex === previous.hex) return;
      const bits = toBits(bytes);
      const flipped = diffBits(previous.bits, bits);
      const version = previous.version + 1;
      const heatVersions = previous.heatVersions.slice();
      for (const i of flipped) heatVersions[i] = version;
      const changedAt = performance.now();
      const next: DigestView = {
        input: nextText,
        previousInput: previous.input,
        hex,
        bits,
        flippedCount: flipped.length,
        version,
        changedAt,
        heatVersions,
      };
      latest.current = next;
      setView(next);
      experienceStore.getState().setDigest({ input: nextText, hex, bits, flipped, version, changedAt });
      announce(describe(next, seed).spoken);
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && text !== seed) {
      event.preventDefault();
      update(seed);
    }
  }

  const { result, note } = describe(view, seed);
  const waveMs = reduceMotion ? 0 : duration.wave;
  const fieldReady = webgl === "ready";

  return (
    <>
      <figure className={styles.figure} data-webgl={webgl}>
        <div ref={slotRef} className={styles.slot}>
          <DigestSpiral bits={view.bits} heatVersions={view.heatVersions} waveMs={waveMs} hidden={fieldReady} />
        </div>
        <figcaption className={styles.caption}>{fieldReady ? COPY.captionField : COPY.captionDots}</figcaption>
      </figure>

      <div className={styles.panel}>
        <label htmlFor="digest-input" className={styles.label}>
          {COPY.label}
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
          enterKeyHint="done"
          aria-describedby="digest-help"
        />
        <p id="digest-help" className={styles.help}>
          {COPY.help}
        </p>
        <p className={styles.result}>{result}</p>
        <SplitFlap hex={view.hex} changedAt={view.changedAt} waveMs={waveMs} />
        <p className={styles.note}>{note}</p>
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  );
}
