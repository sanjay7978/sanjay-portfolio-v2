import Link from "next/link";
import { profile } from "@/content/profile";
import styles from "./SiteHeader.module.css";

/**
 * Phase 1 header: only destinations that exist are linked. Work, About, Lab,
 * Résumé and Contact join as their sections and files land (docs/ROADMAP.md, Phase 2).
 */
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.wordmark}>
        {profile.name}
      </Link>
      <nav aria-label="Primary">
        <ul className={styles.nav}>
          <li>
            <a href={`mailto:${profile.links.email}`}>Email</a>
          </li>
          <li>
            <a href={profile.links.github}>GitHub</a>
          </li>
          <li>
            <a href={profile.links.linkedin}>LinkedIn</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
