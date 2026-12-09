import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { countOnes, diffBits, sha256, sha256Bytes, toBits, toHex } from "@/lib/crypto/sha256";

const enc = (s: string) => new TextEncoder().encode(s);

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("sha256", () => {
  const vectors: [string, string][] = [
    ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
    ["abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    ["sanjay", "021fb044d1c216bc015a04fce9067ffb109253369c8c0a82ffe5941aa4ed7fa7"],
  ];

  it.each(vectors)("known vector %j", async (text, hex) => {
    expect(toHex(sha256Bytes(enc(text)))).toBe(hex);
    expect(toHex(await sha256(text))).toBe(hex);
  });

  it("sanjay has 122 one-bits", async () => {
    expect(countOnes(toBits(await sha256("sanjay")))).toBe(122);
  });

  it("sanjay vs sanjaY differ in 126 bits", async () => {
    const a = toBits(await sha256("sanjay"));
    const b = toBits(await sha256("sanjaY"));
    expect(diffBits(a, b)).toHaveLength(126);
  });

  it("toBits is MSB first", () => {
    const bits = toBits(new Uint8Array([0x80, 0x01]));
    expect(bits).toHaveLength(16);
    expect(bits[0]).toBe(1);
    expect(bits[7]).toBe(0);
    expect(bits[15]).toBe(1);
  });

  it("fallback matches node:crypto for 200 seeded strings", async () => {
    const rnd = mulberry32(1234);
    const pool = ["a", "Z", "7", " ", "é", "ß", "日", "本", "😀", "🧪"];
    const lengths = [55, 56, 63, 64, 65];
    for (let n = 0; n < 200; n++) {
      const len = n < lengths.length ? lengths[n] : Math.floor(rnd() * 301);
      let s = "";
      for (let k = 0; k < len; k++) s += pool[Math.floor(rnd() * pool.length)];
      const expected = createHash("sha256").update(s, "utf8").digest("hex");
      expect(toHex(sha256Bytes(enc(s)))).toBe(expected);
      expect(toHex(await sha256(s))).toBe(expected);
    }
  });
});
