import { createStore } from "zustand/vanilla";

/**
 * The experience store: the only channel between the DOM and the WebGL layer
 * (docs/ARCHITECTURE.md, "The DOM–WebGL contract"). The DOM writes intent; WebGL reads it
 * with getState() inside the frame loop and writes status back.
 */
export interface DigestSnapshot {
  /** Exactly the text that was hashed: what the field shows, including the empty string. */
  input: string;
  hex: string;
  /** 256 entries of 0 or 1, most significant bit first. */
  bits: Uint8Array;
  /** Bit indices that changed from the previous digest. */
  flipped: number[];
  /** Increases on every change; 0 is the seed shown at load. */
  version: number;
  /** performance.now() when the change was committed; every wave (DOM and WebGL) starts here. */
  changedAt: number;
}

/** pending: deciding or loading; ready: the field is on screen; lite: 2D by choice or capability; failed: WebGL broke. */
export type WebglStatus = "pending" | "ready" | "lite" | "failed";

/** A DOM region the scene must respect, in viewport CSS pixels. */
export interface SceneAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type AnchorName = "heroFigure";

export interface ExperienceState {
  digest: DigestSnapshot | null;
  setDigest: (digest: DigestSnapshot) => void;
  webgl: WebglStatus;
  setWebgl: (status: WebglStatus) => void;
  anchors: Partial<Record<AnchorName, SceneAnchor>>;
  setAnchor: (name: AnchorName, rect: SceneAnchor | undefined) => void;
}

export const experienceStore = createStore<ExperienceState>()((set) => ({
  digest: null,
  setDigest: (digest) => set({ digest }),
  webgl: "pending",
  setWebgl: (webgl) => set({ webgl }),
  anchors: {},
  setAnchor: (name, rect) => set((s) => ({ anchors: { ...s.anchors, [name]: rect } })),
}));
