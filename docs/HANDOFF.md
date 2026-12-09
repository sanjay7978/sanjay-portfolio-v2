# Handoff

The live status of the project. Read it first; update it last.

## Status

- **Phase:** 1, signature prototype. Steps 1.1 to 1.7 are done (2026-12-09). Step 1.8 needs Sanjay: frame times in a normal browser, a real phone, one first-time viewer, then his sign-off. Everything for it is in `docs/PHASE1_SIGNOFF.md`.
- **Gate:** on 2026-12-09 Sanjay approved Bitfield (D-001), chose AI engineering as the positioning (D-028), picked the projects (D-029, D-030) and approved installing what the project needs. Type, palette and mark (D-009, D-010, D-021) are confirmed at the Phase 1 visual sign-off.
- **Code:** the hero works in the DOM (Lite) and in WebGL: a titanium pin field under a pool of light shows `sha256` of the input in relief, and each edit sends one wave through the field, the 2D spiral and the hex readout. A 2.4 s opening raises the relief while the camera tilts and the light sweeps; the pointer presses the pins.
- **Repository:** private, https://github.com/sanjay7978/sanjay-portfolio-v2. Pull request #1 (Phase 0 docs and 1.1 to 1.3) is merged. Current work is on branch `claude/p1-review-and-field`: Codex's review is committed; everything since is **not committed yet**.

## How to run

```bash
nvm use                      # Node 24 from .nvmrc (the machine default is 25)
npm install
npm run dev -- --port 3100
npm test                     # 94 unit tests
npm run test:e2e             # 18 Playwright tests, desktop and phone, including axe
node scripts/shots.mjs <folder>    # DOM review screenshots, five viewports and reduced motion
node scripts/stills.mjs <folder>   # WebGL stills: Plan and Raking, desktop and portrait, colour and grey
```

Debug flags: `?tier=0..3` (forces a tier; headless Chromium reports software rendering, so it gets Lite without one), `?shot=plan|raking`, `?stats`, `?freeze` (stop once settled), `?noopening`, `?lite`.

## What exists

| Path | Contents |
|---|---|
| `src/app/` | Root layout (fonts, token CSS, header, WebGL mount), home page, global styles |
| `src/design/` | Tokens and motion values |
| `src/content/profile.ts` | Verified facts used by the hero |
| `src/components/` | Header, skip link, `Hero`, `HeroDigest` (input, hashing, result, caption, anchor), `SplitFlap`, `DigestSpiral` |
| `src/state/` | The experience store (digest, WebGL status, anchors) and `useSceneAnchor` |
| `src/lib/` | SHA-256, spiral maths and fixed wave delays, single-edit detection |
| `src/webgl/` | Capability gate and lazy mount, Canvas with error and context-loss handling, frame driver and governor, stats overlay, `FieldSim`, digest relief, pin geometry and material, studio lighting, camera shots and fitting, the opening (`field/opening.ts`, `OpeningRunner.ts`) and the pointer actuator (`field/pointerMath.ts`, `PointerActuator.ts`) |
| `tests/unit/` | 94 tests |
| `tests/e2e/hero.spec.ts` | 18 tests: seed, one-character change, Escape, empty input, rapid edits, input stability, 320 px reflow, 44 px targets, skip link, axe |
| `docs/PHASE1_SIGNOFF.md` | What Sanjay measures and checks for the 1.8 sign-off |
| `docs/REVIEW_PHASE_1.3.md` | Codex's independent review; responses in D-036 to D-038 and D-040 |
| `docs/shots/` | `phase1/` (original), `phase1-review/` (after the review fixes), `phase1-stills/` (WebGL stills, including one mid-wave frame) |

## Next steps

1. **1.8 sign-off** (`docs/PHASE1_SIGNOFF.md`): Sanjay's frame times, phone check and first-time viewer; his decision on the look (D-009, D-010, D-021, D-040). Record numbers under Measurements.
2. **Polish from the sign-off:** judge the opening in motion (the Plan-shot start is still a dim plate rather than a dark bed with one lit pin), chamfer glints and contrast, relief height, and the shadow-step define that recompiles on a tier drop (D-042).
3. **Phase 2, after sign-off:** extract full entries for CI Doctor, FileGuard and VolEdge from their READMEs into `docs/CONTENT.md`, then the content schema, the sections and the case-study template (`docs/ROADMAP.md`).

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

1. **The "grid of cubes" look.** The first art-direction pass reads as a lit instrument, not a demo (`docs/shots/phase1-stills/`). Keep judging from stills, in grey as well as colour.
2. **One object for seven sections.** Shots, light and field modes must change enough between sections.
3. **Main-thread cost at High tier.** 0.26 ms per simulation step in Node; confirm in the browser in 1.8.
4. **Text over the scene.** The hero keeps the field in its own slot; later sections need the contrast sampling.
5. **Content gaps.** Unconfirmed details stay hidden rather than padded.

## Environment notes

- Sanjay's machine: Apple M3. Node 24.24.0 through nvm for this project; his default stays 25.2.1 (D-031). npm 11.21.3 under Node 24.
- Playwright Chromium (build 1255) is installed. `scripts/stills.mjs` launches it with `--use-angle=metal` to render on the GPU; headless Chromium otherwise reports a software renderer (Lite, D-039).
- The built-in browser pane only renders WebGL while the session is open in a window.
- `.claude/launch.json` (ignored by git) runs `next dev` on port 3100 with Node 24.
- A stray `package-lock.json` sits in Sanjay's home folder; `next.config.ts` pins `turbopack.root`.
- `next dev` maintains a Next.js block at the end of `AGENTS.md`; leave it.
- The previous attempt lives in `~/Desktop/portfolio-kit`. Do not copy code from it (D-027).

## In progress

| Agent | Branch | Task | Paths | Since |
|---|---|---|---|---|
| Claude | `claude/p1-review-and-field` | Review fixes and 1.4 to 1.6, waiting for Sanjay's OK to commit | `src/`, `tests/`, `scripts/`, `docs/` | 2026-12-09 |

## Measurements

| What | Result | Conditions |
|---|---|---|
| `FieldSim.step(1/60)` at 192 × 108 (20,736 pins, 2 substeps) | 0.258 ms, mean of 20 calls | Node 24 under Vitest, Apple M3, 2026-12-09. Not a browser measurement. |
| Shader programs across the first digest change | 6 before, 6 after | Reported by the implementing agent from a dev build, 2026-12-09. Not yet re-checked. |

Browser frame times are measured in 1.8, in a normal browser window, with device, browser and version, viewport, DPR and tier, median of three runs.

## Session log

- **2026-12-09, Claude (Phase 0):** research, direction and all documentation.
- **2026-12-09, Claude (Phase 1.1 to 1.3):** Node 24, scaffold, tokens, hero, digest, 2D spiral; pull request #1, merged with CI passing.
- **2026-12-09, Codex:** independent review of 1.3 (`docs/REVIEW_PHASE_1.3.md`).
- **2026-12-09, Claude (review response and 1.4 to 1.6):**
  - Accepted most of the review: 320 px reflow, a stable input, phone composition, the empty-input hash and reset state, accurate copy, 44 px targets, the caption, interruption-safe waves (D-036 to D-038).
  - A Sonnet subagent built the WebGL shell, the field, lighting and camera from a written spec, and fixed early heat arrival in `FieldSim`.
  - Claude art-directed from stills: framing on the relief, a pool of light, obsidian dissolve, a low front-left key, Heat Blue reflectance (D-040, D-041).
  - All checks pass: lint, type-check, 85 unit, build, 18 end-to-end. Nothing committed since the review.
- **2026-12-09, Claude (1.7 and the comparison):** a Sonnet subagent built the opening and the pointer actuator from a spec; Claude reviewed frames on the GPU and changed the light sweep's start (grazing, back left), darkened the overhead panel, enlarged the actuator and the hero instrument (D-043, D-044). Compared Bitfield with portfolio-kit from live renders (`docs/RESEARCH.md`). Wrote the sign-off kit. All checks pass: lint, type-check, 94 unit, build, 18 end-to-end. Not committed yet.
