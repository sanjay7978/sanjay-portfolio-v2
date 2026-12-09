# Decisions

An append-only log. Never rewrite an accepted decision: add a new entry that supersedes it and change the old entry's status to "Superseded by D-xxx".

**Statuses**
- **Proposed:** waiting for Sanjay.
- **Accepted:** in force.
- **Superseded:** replaced by a later entry.

Technical decisions marked Accepted were made in Phase 0 on verified facts and can be reopened with a new entry. Creative decisions stay Proposed until Sanjay approves them.

## Assumptions

| ID | Assumption | If wrong |
|---|---|---|
| A-1 | Superseded by D-028 (2026-12-09): the primary audience is recruiters hiring for AI engineering. | |
| A-2 | Hosting is Vercel's free tier. | Static export also works; revisit D-017 and D-019. |
| A-3 | The domain is not chosen yet. | Canonical URLs and `security.txt` wait for it. |
| A-4 | Superseded by D-029 (2026-12-09): Sanjay chose the projects. | |
| A-5 | English only. | Add i18n routing in Phase 2. |
| A-6 | Sanjay's Apple M3 MacBook is the main development and test device. | Re-measure budgets on the actual device. |
| A-7 | No budget for paid fonts, assets or services. | Upgrade paths are noted in D-009. |
| A-8 | Claude Code and OpenAI Codex both work in this repository, coordinated through the docs. | Simplify `AGENTS.md`. |

## Log

### D-001 Concept: Bitfield
- **Status:** Accepted: approved by Sanjay on 2026-12-09
- **Context:** the brief asks for an original, cinematic, technically credible concept, evaluated against at least two alternatives. Sanjay's projects share one pattern: deterministic checks around AI and data.
- **Decision:** a shape display of machined titanium pins, with "Digest" (a live SHA-256 avalanche) as the signature interaction and "show the proof" as the thesis. Details in `VISION.md`.
- **Alternatives:** Alloy (the brief's suggested sculpture: generic metaphor, close to the previous attempt's machined core, costly to render); Signal (cursor-reveal and noise clichés, heavy on phones). Weighted scores out of 95: Bitfield 84, Alloy 49, Signal 51.
- **Consequences:** one object must carry seven sections, so camera, light and field modes have to vary deliberately. The site must rise far above the "grid of cubes" demo through material, light, camera and meaning.

### D-002 Thesis and content rule: show the proof
- **Status:** Accepted with D-001, 2026-12-09
- **Decision:** every metric on the site links to its source, and every visual in the scene encodes real data. Enforced by the content schema (D-025): the build fails without sources.
- **Consequences:** some numbers cannot be shown until a source exists. That is intended.

### D-003 Rendering: WebGL2 and GLSL through three.js `WebGLRenderer`
- **Status:** Accepted, 2026-12-09
- **Context:** three.js r187 also offers `WebGPURenderer` with TSL node materials, and Safari, Chrome and Firefox ship WebGPU on most platforms.
- **Decision:** WebGL2 with hand-written GLSL.
- **Why:** the brief asks for custom GLSL and React Three postprocessing, which is WebGL-only; WebGL2 has the widest support and the best debugging tools.
- **Consequences:** materials are isolated in `src/webgl/field` so a later WebGPU port touches one area.

### D-004 Pin simulation on the CPU
- **Status:** Accepted, 2026-12-09
- **Decision:** typed-array springs on the main thread at a fixed 120 Hz step, uploaded as a small float texture each frame while awake.
- **Alternatives:** GPGPU ping-pong targets (more impressive, harder to test, depends on float render-target support); a worker with `SharedArrayBuffer` (needs cross-origin isolation headers).
- **Consequences:** deterministic and unit-testable. The 3 ms main-thread budget must be measured in Phase 1. Revisit if it is exceeded at High tier.

### D-005 One persistent canvas; the DOM owns content
- **Status:** Accepted, 2026-12-09
- **Decision:** a single fixed canvas mounted in the root layout, persisting across routes; all text and controls in the DOM; communication through one store.
- **Consequences:** seamless route transitions (the Dive), and a complete site when WebGL is off.

### D-006 Animation stack
- **Status:** Accepted, 2026-12-09
- **Decision:** GSAP with ScrollTrigger for DOM timing and section progress; Lenis for wheel smoothing only; in-house springs for everything in WebGL. No Framer Motion or react-spring.
- **Why:** one DOM animation system, one physics model, no competing tickers. Lenis and ScrollTrigger share GSAP's ticker.

### D-007 No physics engine
- **Status:** Accepted, 2026-12-09
- **Decision:** no Rapier. Pins, camera and interface move on damped springs.
- **Why:** nothing in the design collides or stacks. Rapier would add WASM weight for no visible gain.

### D-008 Styling: CSS Modules and TypeScript tokens
- **Status:** Accepted, 2026-12-09
- **Decision:** CSS Modules with native nesting. `src/design/tokens.ts` is the single source, emitted as CSS custom properties in the root layout and imported directly by WebGL code. No Tailwind.
- **Why:** art-directed layouts, clean markup, one source of values for both layers.

### D-009 Typefaces: Archivo and Chivo Mono
- **Status:** Accepted with D-001, 2026-12-09; Sanjay confirms the look at the Phase 1 sign-off
- **Decision:** Archivo (variable width and weight) for everything people read, Chivo Mono for machine data only. Both by Omnibus-Type, under the SIL Open Font License, self-hosted through `next/font`.
- **Why:** the width axis lets display type turn wide and calm while body text stays normal. Neither family is used by the references or by the previous attempt.
- **Upgrade path:** a licensed grotesk and mono pair could replace them later without changing roles or tokens.

### D-010 Palette and accent
- **Status:** Accepted with D-001, 2026-12-09; Sanjay confirms the look at the Phase 1 sign-off
- **Decision:** Obsidian, Graphite, Titanium, Pearl, with Heat Blue as the only accent. Values and contrast in `DESIGN.md`.
- **Why:** follows the brief's palette. The accent is the colour titanium turns when energy passes through it, and it has one meaning: changed, active or focused. It is deliberately different from the previous attempt's Ember orange.

### D-011 Pinned versions
- **Status:** Accepted, 2026-12-09
- **Decision:** `three` ~0.187 (postprocessing allows `<0.188`), `react` and `react-dom` ~19.3 (fiber allows `<19.4`), `typescript` 6.0.3 (typescript-eslint and eslint-config-next allow `<6.1`).
- **Consequences:** upgrade these together and only after checking peer ranges. TypeScript 7 waits for the lint toolchain.

### D-012 Node 24 LTS
- **Status:** Accepted, 2026-12-09
- **Decision:** pin Node 24 LTS in `.nvmrc` and `engines`. Node 26 LTS is acceptable once the host supports it.
- **Context:** Sanjay's machine runs Node 25.2.1, an odd-numbered release past its end of life. Installing a new runtime needs his OK.

### D-013 Shaders as TypeScript strings
- **Status:** Accepted, 2026-12-09
- **Decision:** GLSL lives in `*.glsl.ts` modules exporting strings tagged `/* glsl */`.
- **Why:** works with Turbopack without loaders, type-checked imports, editor highlighting.

### D-014 Extending three.js materials with a small helper
- **Status:** Accepted, 2026-12-09
- **Decision:** `patchMaterial` on `onBeforeCompile`, with each patch naming the chunk it hooks and failing loudly in development if the chunk is missing.
- **Alternative:** `three-custom-shader-material` 6.4.0 is cleaner to write but has lagged behind three.js releases.
- **Consequences:** keeps three.js lighting, environment reflections, anisotropy and iridescence while adding heightfield logic. Revisit if patches multiply.

### D-015 Heightfield occlusion and shadows in the pin shader
- **Status:** Accepted, 2026-12-09
- **Decision:** no shadow maps. The pin shader samples neighbour heights for occlusion and marches the height texture toward the key light for shadows.
- **Why:** exact for a heightfield, cheap, a single pass, and no shadow-map resolution artefacts on thousands of small pins.

### D-016 Quality by measured frame time
- **Status:** Accepted, 2026-12-09
- **Decision:** a starting tier from capability checks and an optional GPU-name hint (a hidden name on desktop starts High), then a frame-time governor that lowers DPR before it drops a tier.
- **Why:** the previous attempt dropped a fast Mac to the lowest tier because Brave hides the GPU name.

### D-017 Static rendering on Vercel
- **Status:** Accepted, 2026-12-09
- **Decision:** static generation for every page; GitHub data fetched at build time and revalidated daily; no runtime secrets.

### D-018 No contact form in version 1
- **Status:** Accepted, 2026-12-09
- **Decision:** an email address with copy-to-clipboard, a `mailto:` link, and links to GitHub, LinkedIn and the résumé.
- **Why:** no spam or abuse surface, no backend, no third party. A form can come later behind rate limiting.

### D-019 Privacy and security posture
- **Status:** Accepted with D-001, 2026-12-09 (the script-policy detail stays open until Phase 6)
- **Decision:** no cookies, analytics or third-party scripts; the security headers listed in `ARCHITECTURE.md`; `security.txt`.
- **Open:** a strict script policy needs per-request nonces, which makes pages dynamic. Phase 6 measures that cost against static pages with a weaker script policy and records the choice here.

### D-020 Sound and haptics
- **Status:** Accepted, 2026-12-09
- **Decision:** synthesized with the Web Audio API, off by default, enabled only by an explicit control. Haptics only where `navigator.vibrate` exists, also off by default.

### D-021 Identity mark from the digest
- **Status:** Accepted with D-001, 2026-12-09; the input string is still Sanjay's call
- **Decision:** the logo is the phyllotaxis spiral of `sha256("sanjay")`, generated by a build script.
- **Open:** Sanjay chooses the input string (for example `sanjay` or `r sanjay`); the mark changes completely if it changes.

### D-022 Native cursor
- **Status:** Accepted, 2026-12-09
- **Decision:** no custom cursor. The field shows the pointer's influence physically.

### D-023 No count-ups or scrambled text
- **Status:** Accepted, 2026-12-09
- **Decision:** numbers appear as they are. A split-flap change is used only for digests, where only the changed characters turn.

### D-024 npm
- **Status:** Accepted, 2026-12-09
- **Decision:** npm with a committed `package-lock.json`, matching Sanjay's other projects.

### D-025 Typed, validated content
- **Status:** Accepted, 2026-12-09
- **Decision:** content as TypeScript modules validated by zod schemas at build time. MDX through `@next/mdx` only if a case study needs long-form formatting.
- **Consequences:** text originates in `docs/CONTENT.md` and is mirrored into `src/content`. Both change together.

### D-026 No AI attribution in commits or pull requests
- **Status:** Accepted, 2026-12-09
- **Context:** Sanjay asked on 2026-11-14, in the previous attempt, that no `Co-Authored-By: Claude` line appear in commits.
- **Decision:** no AI co-author or "generated with" lines in commits or pull request descriptions, for every agent.

### D-027 A fresh start
- **Status:** Accepted, 2026-12-09
- **Decision:** nothing is copied from `~/Desktop/portfolio-kit` except its verified content and its lessons (`RESEARCH.md`).
- **Why:** the new site must not read as version two of the particle universe.

### D-028 Positioning: AI engineering first
- **Status:** Accepted, 2026-12-09
- **Context:** Sanjay: "i am interested in ai engineering so i want portfolio for that".
- **Decision:** the site is written for recruiters and engineers hiring AI engineers. His programme (Computer Science and Engineering, Information Security) stays as a fact; security shows up through how his AI systems are checked, not as the headline. Supersedes A-1.
- **Consequences:** the hero lead, project order and Lab lean toward AI engineering. The thesis "show the proof" fits unchanged: evaluation, verification and guardrails are core AI-engineering work.

### D-029 Project selection
- **Status:** Accepted, 2026-12-09
- **Context:** Sanjay asked to include CI Doctor, FileGuard, VolEdge, DevPulse, the Credit Risk Engine, Smart Router, UDP AI Transfer and the CDC Mail Tracker, plus the other strongest projects, whether their repositories are public or private.
- **Decision:** Selected work, in order: Kelvin, CI Doctor, Smart Router, Credit Risk Engine, Kernel Log Analyzer, DevPulse. More projects: UDP AI Transfer, FileGuard, VolEdge, CDC Mail Tracker, F.R.I.D.A.Y. Earlier work, listed briefly: FitMart, DriveEase, the LR parsing GUI. Every project can have a case-study page.
- **Why this order:** the first six are the most direct evidence of AI engineering (LLM verification, agents, routing, calibrated ML, on-device models, LLM products). Supersedes A-4.

### D-030 Private repositories
- **Status:** Accepted, 2026-12-09
- **Decision:** private projects are included; their repository links are hidden (they would return 404 for visitors) until Sanjay makes a repository public. Live demos, measured results and README content are shown as usual.

### D-031 Node 24 through nvm
- **Status:** Accepted, 2026-12-09
- **Decision:** Node 24 LTS installed with nvm (already on Sanjay's machine). His default Node (25.2.1) is left unchanged so his other projects are not affected; this project selects 24 through `.nvmrc` (`nvm use`).

### D-032 A 2D spiral before and without WebGL
- **Status:** Accepted, 2026-12-09
- **Decision:** the hero renders the digest as an SVG phyllotaxis spiral (256 dots, filled for 1-bits, rings for 0-bits), updated live by the same digest code. It is what Lite mode shows, what shows while the 3D loads, and the source of the mark.
- **Why:** Lite mode should keep the interaction's meaning, not show an empty frame. It also lets Sanjay judge the digest interaction before the 3D exists.

### D-033 TypeScript 5.9.3 and ESLint 10
- **Status:** Accepted, 2026-12-09. Supersedes the TypeScript part of D-011.
- **Context:** create-next-app 16.5.1 installs TypeScript ^5 and ESLint ^10, not TypeScript 6.
- **Decision:** follow the template: TypeScript 5.9.3 pinned, ESLint 10.16.0.
- **Why:** it is the combination the Next.js team ships. npm warns that three plugins bundled by `eslint-config-next` declare ESLint ≤ 9, but linting runs cleanly; revisit if a rule breaks.

### D-034 Cache Components and partial prefetching
- **Status:** Accepted, 2026-12-09
- **Decision:** keep `cacheComponents` and `partialPrefetching` on, as create-next-app 16.5.1 sets them.
- **Consequences:** server components avoid uncached asynchronous work during prerendering. The hero computes its seed digest with the synchronous SHA-256, so `/` stays fully static.

### D-035 Review screenshots with Playwright
- **Status:** Accepted, 2026-12-09
- **Decision:** `scripts/shots.mjs` captures each phase's review screenshots at the four review viewports plus reduced motion, using Playwright's full Chromium (`channel: "chromium"`), into `docs/shots/<phase>/`.
- **Why:** the browser pane changes size while it works, so its screenshots are not repeatable.

### D-036 Hash exactly what the field shows
- **Status:** Accepted, 2026-12-09 (from Codex's review, P1)
- **Decision:** the digest is always the SHA-256 of the field's current text, including the empty string. Escape restores the seed and a distinct resting state.
- **Why:** falling back to the seed when the field was empty showed a hash that did not belong to what the visitor saw. On a site whose thesis is "show the proof", the readout must never mislead. Supersedes the "empty field returns to sanjay" rule in I-2.

### D-037 Fixed wave delays; latest digest wins
- **Status:** Accepted, 2026-12-09 (from Codex's review, P1)
- **Decision:** each dot, pin and hex character waits a delay fixed by its spiral position (pins: distance from the centre), never by which bits flipped. When a newer digest arrives, each element changes from what it currently shows straight to the newest value as the newest wave reaches it. Pending heat moves with its pin's new arrival time.
- **Why:** with flip-dependent delays a later wave could overtake an earlier one, so digits could jump backward and heat could land before heights changed. Fixed delays make interruption well-defined in all three renderers.

### D-038 Response to Codex's Phase 1.3 review
- **Status:** Accepted, 2026-12-09
- **Accepted and done:** 320 px overflow (container query, two groups per row); input moving on the first edit (reserved note space, shared bottom edge); phone composition (smaller figure, input above the fold at 390 × 844); ambiguous clear and reset (D-036); the overclaiming explanation (new copy, single-character wording); 44 px header targets; a stronger result line and a functional label ("Change one character, or type anything"); a caption that says what the dots are; interrupted waves (D-037); pending hashes discarded after unmount.
- **Accepted for 1.4 to 1.6:** a still contact sheet (Plan and Raking, desktop and portrait, heat off, post off, grayscale check) before choreography; one event across DOM and field with heat confined to changed footprints; a governor that never samples sleep.
- **Deferred:** the opening around the visitor's first action (1.7); the first-time-viewer test and real-phone keyboard check (Sanjay, at the 1.8 sign-off); the hero lead's wording (Sanjay, question 3); device measurements (1.8).
- **Not adopted:** moving the input above the figure on phones; shrinking the figure was enough. The figure keeps its place between the introduction and the control, so the order stays identity, object, instrument.

### D-039 Software renderers get Lite
- **Status:** Accepted, 2026-12-09
- **Decision:** a renderer string naming SwiftShader or llvmpipe means tier 0 (Lite), even if the performance-caveat check passes.
- **Why:** headless Chromium passed the caveat check, rendered tier 3 on the CPU and starved the page; two end-to-end tests failed until this rule existed. `?tier=` still forces a tier for screenshots.

### D-040 Hero framing: a pool of light on the relief
- **Status:** Accepted, 2026-12-09
- **Decision:** in the hero the camera frames the digest relief, not the whole field; light is full over the relief and falls to nothing at 1.32 times its radius; unlit pins and the outer four rows take the page's obsidian; the plinth stays hidden. The relief radius is 0.84 of half the grid's shorter side, and pins are 0.9 units wide.
- **Why:** fitting the whole 192 × 108 field into the slot made each pin about 3 px, so the bed read as texture and the relief as scribbles. A visible slab read as a product on a table. Codex suggested showing a plinth edge to establish thickness; that is saved for the closing Monolith shot, where the storyboard reveals the whole object for the first time.

### D-041 Heat as a reflectance tint
- **Status:** Accepted, 2026-12-09. Supersedes the thin-film detail of the heat tint in D-010.
- **Decision:** heat blends the pin's metal reflectance toward the Heat Blue token (85% at full heat). No iridescence.
- **Why:** three.js thin-film iridescence at the planned settings rendered green-teal, off-brand, and its colour depends on hard-to-tune film thickness. The tint stays physical in behaviour (it shows only where light reflects) and matches the interface accent exactly.

### D-042 Lint suppressions in R3F files
- **Status:** Accepted, 2026-12-09
- **Decision:** four files under `src/webgl` disable `react-hooks/immutability` or `react-hooks/set-state-in-effect` at file level, each with a reason: R3F mutates three.js objects imperatively and creates GPU resources in effects. Narrow them to line level if the rules start catching real bugs.
- **Known limitation:** a tier drop compiles a new pin program, because the shadow step count is a define. Making it a uniform loop bound would remove that compile; revisit in 1.8 if a drop is ever measured as a hitch.

### D-043 The opening as built
- **Status:** Accepted, 2026-12-09
- **Decision:** the opening starts when the shaders are compiled. A flat bed in the overhead Plan shot; the centre pin rises (0 to 240 ms); the seed relief follows as a wave that crosses the relief in about 1.4 s; the camera tilts to Raking and the key light sweeps from a grazing back-left angle to its final front-left position (200 to 2200 ms). Any key, pointer press, wheel, touch, new digest or hidden tab jumps to the final state without moving focus. There is no opening under reduced motion, with `?freeze` or `?noopening`, or when WebGL became ready more than 2.5 s after navigation started.
- **Deviations from the storyboard:** the hex readout does not replay during the opening, because it is already on screen from first paint (the DOM never waits for WebGL). The overhead studio panel is near black so flat tops stay dark in the Plan shot.

### D-044 A larger instrument and a firmer actuator
- **Status:** Accepted, 2026-12-09
- **Decision:** on desktop the hero uses equal columns and the field's slot grows to 74% of the viewport height; the pointer actuator presses a radius of 8 pins (5 on phones), 2.8 units deep, 4.0 while pressed.
- **Why:** compared side by side with portfolio-kit, the first frame read as too quiet; and the first actuator was too subtle to read as a response.
