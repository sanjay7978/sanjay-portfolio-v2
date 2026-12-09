/**
 * Verified facts about Sanjay. Source: docs/CONTENT.md (entries marked Verified).
 * Never add a fact here that is not Verified there (AGENTS.md, rule 1).
 */
export const profile = {
  name: "R Sanjay",
  heroName: "Sanjay",
  /** Verified one-liner, approved 2026-12-04. */
  oneLiner:
    "I'm learning AI/ML to become an AI engineer, and I learn it by building systems that measure themselves.",
  /** Verified wording from his résumés. The "(Information Security)" specialization awaits his confirmation. */
  education: "B.Tech Computer Science and Engineering at VIT Vellore, graduating in May 2028.",
  /** The digest input that defines the hero relief and the mark (D-021). */
  digestSeed: "sanjay",
  links: {
    email: "repakasanju2006@gmail.com",
    github: "https://github.com/sanjay7978",
    linkedin: "https://www.linkedin.com/in/r-sanjay-561805374/",
  },
} as const;
