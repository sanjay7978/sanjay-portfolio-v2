# Handoff

The live status of the project. Read it first; update it last.

## Status

- **Phase:** 1, signature prototype. Steps 1.1 to 1.3 are done (2026-12-09); 1.4 to 1.8 are next.
- **Gate:** on 2026-12-09 Sanjay approved Bitfield (D-001), chose AI engineering as the positioning (D-028), picked the projects (D-029, D-030) and approved installing what the project needs. Type, palette and mark (D-009, D-010, D-021) are confirmed at the Phase 1 visual sign-off.
- **Code:** a Next.js 16.5.1 app whose hero works fully in the DOM: name, lead, live SHA-256 digest with split-flap readout, and a 2D spiral of the bits. The 3D field is not built yet.
- **Repository:** private, https://github.com/sanjay7978/sanjay-portfolio-v2. Pull request #1 (Phase 0 docs and Phase 1.1 to 1.3) was merged into `main` on 2026-12-09 with CI passing. Start new work from `main` on a new branch. CI runs lint, unit tests, build, type-check and Playwright on every pull request.

## How to run

```bash
nvm use                      # Node 24 from .nvmrc (the machine default is 25)
npm install
npm run dev -- --port 3100
npm test                     # 55 unit tests
npm run test:e2e             # 8 Playwright tests, desktop and phone, including axe
node scripts/shots.mjs phase1   # review screenshots, dev server must be running
```

## What exists

| Path | Contents |
|---|---|
| `src/app/` | Root layout (fonts, token CSS, header), home page, global styles |
| `src/design/tokens.ts`, `motion.ts` | Colour, type, spacing, layout, z-index, durations, easings, springs |
| `src/content/profile.ts` | Verified facts used by the hero |
| `src/components/layout/` | `SiteHeader` (Email, GitHub, LinkedIn only: other destinations do not exist yet), `SkipLink` |
| `src/components/sections/` | `Hero` (server; seed digest computed at build time), `HeroDigest` (client: input, hashing, live region) |
| `src/components/ui/` | `SplitFlap` (only changed characters turn, timed to the wave), `DigestSpiral` (2D spiral, D-032) |
| `src/state/store.ts` | The experience store; the hero already writes every digest change to it |
| `src/lib/crypto/sha256.ts` | Web Crypto with a tested pure-TypeScript fallback; hex, bits, diff |
| `src/lib/digest/spiral.ts` | Phyllotaxis positions, spacing, wave delays shared by DOM and WebGL |
| `src/webgl/field/FieldSim.ts` | CPU spring simulation with waves, heat, actuator, sleep |
| `src/webgl/field/sources/digest.ts` | Digest relief with precomputed footprints |
| `src/webgl/core/quality.ts`, `governor.ts` | Tier table and selection; frame-time governor |
| `tests/unit/` | 55 tests (Vitest) |
| `tests/e2e/hero.spec.ts` | Seed digest, a one-character change flipping 126 bits, Escape, skip link, axe |
| `scripts/shots.mjs` | Review screenshots (D-035) |
| `docs/shots/phase1/` | 15 screenshots from 2026-12-09: four viewports and reduced motion, at seed, mid-wave and changed |

## Next steps

1. **1.4 Experience shell.** `src/webgl/ExperienceMount.tsx` (a client component using `next/dynamic` with `ssr: false`), mounted from `layout.tsx`. The capability gate feeds `chooseInitialTier`. Canvas with `frameloop="demand"`, the governor, an error boundary, context-loss handling, and the debug flags `?tier=`, `?freeze`, `?stats`, `?lite`. When the field is ready, hide the 2D spiral; it stays as the Lite and loading view.
2. **1.5 The field.** Pin geometry, `PinField` (InstancedMesh fed by a DataTexture of `FieldSim.height` and `heat`), the material patch, the studio environment, the plinth, camera shots Plan and Raking with fitting, AgX. It must read as a machined instrument, not a cube demo (risk 1): judge renders early.
3. **1.6 The digest in matter.** Subscribe to `experienceStore` digests, run `renderDigest`, then `setTargets` with a wave from the spiral centre (centre to edge in `duration.wave`), and `addHeat` on `footprintCellsFor(flipped)`. The DOM readout already uses the same timing.
4. **1.7 Opening and actuator.**
5. **1.8 Review and measurement.** Screenshots; Sanjay measures frame times in a normal browser; his visual sign-off.

## Questions for Sanjay

1. Should the hero say "Sanjay" or "R Sanjay"? Should the mark use `sanjay` as its input string?
2. May the site add "(Information Security)" to your programme name? The hero now shows only the wording from your résumés.
3. The hero lead uses your approved one-liner. Keep it, or switch to the shorter "I build AI systems that check their own work"? Please also approve or rewrite the three draft principles in `docs/VISION.md` (Scene 2).
4. Which résumé PDF should the site publish? The previous site's PDF is the data-science version; an AI-engineering version would fit this positioning.
5. Links to real open-source contributions in other people's repositories, and hackathon details (event, date, outcome)?
6. Dates and credential links for OCI AI Foundations Associate and AWS Certified Cloud Practitioner?
7. Do you want a portrait on the site?
8. Do you have a domain in mind?
9. Optional: may the isolated browser accept studiolumio.com's analytics cookies to finish that analysis?

## Risks to watch

1. **The "grid of cubes" look.** The field must read as a machined instrument, not a creative-coding demo. Judge it in Phase 1 renders before building further.
2. **One object for seven sections.** Shots, light and field modes must change enough between sections.
3. **Main-thread cost of the CPU simulation at High tier.** Measured at 0.26 ms per frame in Node (below); confirm in the browser in 1.8. GPU simulation is the fallback (D-004).
4. **Text over the scene.** Composition plus contrast sampling, with scrims only where unavoidable.
5. **Content gaps.** Unconfirmed details stay hidden rather than padded.

## Environment notes

- Sanjay's machine: Apple M3. Node 24.24.0 through nvm for this project; his default stays 25.2.1 (D-031). npm 11.21.3 under Node 24.
- Playwright Chromium (build 1255) is installed in `~/Library/Caches/ms-playwright`.
- `.claude/launch.json` (ignored by git, machine-specific) runs `next dev` on port 3100 with Node 24 for the Claude desktop app's browser pane.
- A stray `package-lock.json` sits in Sanjay's home folder (not part of this project); `next.config.ts` pins `turbopack.root` so Next.js ignores it.
- `next dev` maintains a Next.js block at the end of `AGENTS.md`; leave it.
- Blender 5.3 was installed with Homebrew for the previous attempt. Not needed by this concept.
- The previous attempt lives in `~/Desktop/portfolio-kit` (private repository `sanjay7978/sanjay-portfolio`). Do not copy code from it (D-027).

## In progress

| Agent | Branch | Task | Paths | Since |
|---|---|---|---|---|
| | | | | |

## Measurements

| What | Result | Conditions |
|---|---|---|
| `FieldSim.step(1/60)` at 192 × 108 (20,736 pins, 2 substeps) | 0.258 ms, mean of 20 calls | Node 24 under Vitest, Apple M3, 2026-12-09. Not a browser measurement. |

Browser frame times are measured in 1.8, in a normal browser window, with device, browser and version, viewport, DPR and tier, median of three runs.

## Session log

- **2026-12-09, Claude (Phase 0):** inspected four reference sites fully and studiolumio.com partly (entering it means accepting analytics cookies); reviewed the previous attempt and Sanjay's feedback; gathered verified content; checked package versions, peer ranges and font axes; computed contrast ratios and `sha256("sanjay")`; wrote all documentation.
- **2026-12-09, Claude (Phase 1.1 to 1.3):**
  - Recorded Sanjay's approvals and answers (D-028 to D-032).
  - Installed Node 24 through nvm, initialized git, scaffolded Next.js 16.5.1 to match its own template (D-033, D-034).
  - Built tokens, fonts, header, hero, the live digest, the split-flap readout and the 2D spiral.
  - A Sonnet subagent wrote the pure modules and 55 unit tests.
  - Added 8 Playwright tests including axe; the production build prerenders `/` as static.
  - Saved review screenshots to `docs/shots/phase1/`.
  - At Sanjay's request, created the private repository, pushed `main` (root commit) and `claude/p1-hero` (four commits plus this handoff update), and opened pull request #1.
- **2026-12-09:** Sanjay merged pull request #1; its CI run passed. Local `main` is synced. This handoff edit is not committed yet: include it in the next branch.

- **2026-12-09, Codex:** Completed the [independent Phase 1.3 review](REVIEW_PHASE_1.3.md). First address the 320 px digest overflow, focused-input shift and ambiguous clear state, then test the phone composition and judge the first unheated Raking still in 1.5. Recommendations await implementation and visual sign-off.
