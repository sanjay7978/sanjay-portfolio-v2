import { createStore } from "zustand/vanilla";

/**
 * The experience store: the only channel between the DOM and the WebGL layer
 * (docs/ARCHITECTURE.md, "The DOM–WebGL contract"). The DOM writes intent; WebGL reads it
 * with getState() inside the frame loop and writes status back.
 */
export interface DigestSnapshot {
  /** The text that was hashed (the seed when the field is empty). */
  input: string;
  hex: string;
  /** 256 entries of 0 or 1, most significant bit first. */
  bits: Uint8Array;
  /** Bit indices that changed from the previous digest. */
  flipped: number[];
  /** Increases on every change; 0 is the seed shown at load. */
  version: number;
  /** performance.now() when the change was committed; the wave starts here. */
  changedAt: number;
}

export interface ExperienceState {
  digest: DigestSnapshot | null;
  setDigest: (digest: DigestSnapshot) => void;
}

export const experienceStore = createStore<ExperienceState>()((set) => ({
  digest: null,
  setDigest: (digest) => set({ digest }),
}));
