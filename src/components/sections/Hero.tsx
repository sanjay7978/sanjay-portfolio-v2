import { profile } from "@/content/profile";
import { sha256Bytes, toHex } from "@/lib/crypto/sha256";
import { HeroDigest } from "./HeroDigest";
import styles from "./Hero.module.css";

// Computed at build time with the synchronous implementation, so the first paint
// (and visitors without JavaScript) already show the real digest of the seed.
const seedHex = toHex(sha256Bytes(new TextEncoder().encode(profile.digestSeed)));

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.intro}>
        <h1 id="hero-title" className={styles.name}>
          {profile.heroName}
        </h1>
        <p className={styles.lead}>{profile.oneLiner}</p>
        <p className={styles.meta}>{profile.education}</p>
      </div>
      <HeroDigest seed={profile.digestSeed} seedHex={seedHex} />
    </section>
  );
}
