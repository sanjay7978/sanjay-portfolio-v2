# Roadmap

Each phase ends at a gate: Sanjay reviews and approves before the next phase starts. Tick boxes as work lands and record details in `HANDOFF.md`. Sizes are relative (S, M, L), not promises.

## Phase 0: Research and direction ✅ (2026-12-09)

- [x] Inspect the five reference sites (`RESEARCH.md`); studiolumio.com only partly, because entering it means accepting analytics cookies
- [x] Review the previous attempt and Sanjay's recorded feedback
- [x] Collect verified content (`CONTENT.md`)
- [x] Three concepts, evaluation and recommendation (`VISION.md`)
- [x] Design system, motion system, interaction spec, assets (`DESIGN.md`)
- [x] Architecture, budgets, verified package versions (`ARCHITECTURE.md`)
- [x] Decisions and assumptions (`DECISIONS.md`), agent docs, handoff
- [x] **Gate:** Sanjay approved Bitfield on 2026-12-09 (D-001), chose AI engineering as the positioning (D-028) and picked the projects (D-029). Type, palette and mark are confirmed at the Phase 1 sign-off.

## Phase 1: Signature prototype

Only the hero and its 3D interaction. Visual quality is validated here before anything else is built.

**Prerequisites (Sanjay):** approval of Phase 0; OK to install Node 24 LTS; OK to create the git repository and a private GitHub repository.

- [x] **1.1 Scaffold (S).** Done 2026-12-09; CI runs lint, unit tests, build, type-check and Playwright on every pull request. Next.js 16.5.1 with `src/` and the App Router, TypeScript 6.0.3, ESLint flat config with the import-boundary rule, Vitest, Playwright, `.nvmrc`, `engines`, npm scripts (`dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`), a CI workflow.
- [x] **1.2 Tokens and type (S).** Done 2026-12-09; Archivo's tabular figures still to confirm. `src/design/tokens.ts` emitted as CSS variables, Archivo with its width axis and Chivo Mono via `next/font/google`, base styles, focus ring, skip link, a static header, and the hero's DOM layout for desktop and phone with verified text. Confirm Archivo's tabular figures.
- [x] **1.3 Digest without 3D (S).** Done 2026-12-09, with the 2D spiral (D-032). `lib/crypto/sha256.ts` with fallback and known-vector tests; the input, split-flap readout, counter, live region and Escape reset. Works in Lite mode.
- [x] **1.4 Experience shell (M).** Done 2026-12-09. `ExperienceRoot` with the capability gate and lazy import, the store, tiers and governor v1, demand rendering, error boundary and context-loss handling, and debug flags `?tier=`, `?freeze`, `?stats`.
- [x] **1.5 The field (L).** Done 2026-12-09, with a first art-direction pass from still renders (D-040, D-041). `FieldSim` with tests, pin geometry, the instanced field and height texture, the pin material patch (facets, heightfield occlusion and shadows, heat tint), the studio environment, the plinth, camera shots Plan and Raking with fitting, AgX tone mapping.
- [x] **1.6 The digest in matter (M).** Done 2026-12-09: one event through the field, the spiral and the readout, interruption-safe (D-037). The phyllotaxis source with precomputed footprints, the wave scheduler, heat, and the split-flap synced to the wave.
- [x] **1.7 Opening and actuator (M).** Done 2026-12-09 (D-043). The opening sequence (first bit, wave, tilt, light sweep), skip on any input, the reduced-motion path, the pointer actuator and the touch rules.
- [ ] **1.8 Review and measurement (S).** Screenshots done; the sign-off kit is `docs/PHASE1_SIGNOFF.md`. Waiting for Sanjay's measurements and sign-off. Screenshots for desktop, phone, reduced motion and Lite in `docs/shots/phase1/`; frame times on Sanjay's M3 in Chrome and Safari and on one phone, recorded in `HANDOFF.md`; Sanjay's visual sign-off; token adjustments.

**Done when**
- The hero looks finished in Lite mode, before any WebGL.
- With WebGL, the opening plays in about 2.4 s with no hitch and no shader compiled after the first frame.
- The relief starts responding to a keystroke on the next frame.
- High tier on the M3 meets its frame budget, measured.
- The digest is fully usable by keyboard and screen reader.
- Sanjay approves the look.

## Phase 2: Core portfolio

The whole site, complete and useful without WebGL.

- [ ] **2.1 Content (M).** Sanjay's confirmations applied to `CONTENT.md`; schemas and data for every project; the résumé PDF; certifications.
- [ ] **2.2 Sections (L).** About, Work (spreads and index), Skills (derived from projects), Record, Contact, footer. The Lab section stays hidden until Phase 4 ships at least two experiments, so it is never empty.
- [ ] **2.3 Pages (M).** The case-study template and every featured project's page; `/resume` as HTML with the PDF; the 404 page.
- [ ] **2.4 Navigation (S).** Active states, anchors, focus management, the phone menu, the settings menu.
- [ ] **2.5 Metadata and security baseline (S).** Metadata, Open Graph images, JSON-LD, sitemap, robots, response headers, `security.txt`, the generated mark and favicons.
- [ ] **2.6 Tests (S).** The recruiter path, axe on every route, Lite and no-WebGL runs.

**Done when** every route works with WebGL off, the recruiter path takes at most three interactions, axe reports no serious or critical violations, and Sanjay approves the content.

## Phase 3: Immersive experience

- [ ] **3.1 (M)** `SceneDirector`, section progress, and the Horizon, Dolly, Contour, Ledger and Monolith shots, each composed around its text column.
- [ ] **3.2 (L)** Field modes: the introduction's swell; the Work diagrams, conveyor and anchored labels; the skills terrain with focus; the contribution calendar (GitHub fetch); the closing name relief and the last pin.
- [ ] **3.3 (M)** The Dive and its reverse; the case-study relief with step highlighting.
- [ ] **3.4 (M)** Post-processing per tier: depth of field or tilt-shift, bloom, grain with dithering, vignette.
- [ ] **3.5 (S)** Display titles synced to the wavefront; optional display width responding to scroll velocity.
- [ ] **3.6 (M)** The audio engine, its voices and the Sound toggle; haptics.
- [ ] **3.7 (M)** Performance pass: budgets measured, governor tuned, compile and memory checks.

**Done when** the journey has no empty frames, contrast sampling passes over the canvas, every budget has a recorded measurement, and reduced motion has been checked section by section.

## Phase 4: Lab

- [ ] **4.1 (S)** The bench: open and close, URLs, focus, pausing.
- [ ] **4.2 (S)** Avalanche bench: two inputs, bit-level diff, SHA-256 against a deliberately weak checksum.
- [ ] **4.3 (M)** Tamper-evident log: a hash-chained record where editing an entry breaks verification downstream.
- [ ] **4.4 (M)** Kelvin's lexer: a rule runs through a DFA and its states light up. The DFA must come from Kelvin's real source, not be reinvented.
- [ ] **4.5 (L)** Digit field: draw a digit on the pins and a small network classifies it in the browser. Training script and weights are committed and documented; weights stay under 100 KB.

**Done when** each experiment loads on demand (under 40 KB gzip of code each, weights excluded), works by keyboard, starts paused under reduced motion, explains in two sentences what it demonstrates, and makes no claim beyond what it does.

## Phase 5: Polish

- [ ] Typography, spacing and composition reviewed from screenshots at every breakpoint
- [ ] Springs, timings and the opening tuned by eye and on video
- [ ] Lighting and materials tuned; the "grid of cubes" look checked against and avoided
- [ ] A dedicated phone composition pass
- [ ] Scene posters generated
- [ ] Copy pass with Sanjay
- [ ] Empty-frame audit, and the `DESIGN.md` default check rerun
- [ ] Remove one accessory: cut the weakest effect or element

## Phase 6: Production validation

- [ ] Browsers: current Chrome, Safari, Firefox and Edge; iOS Safari; Android Chrome
- [ ] Devices: Sanjay's M3 MacBook; an Intel or AMD integrated-GPU laptop if one is available; a mid-range Android phone; an iPhone
- [ ] Core Web Vitals and frame times measured and recorded
- [ ] Accessibility: axe, keyboard-only, VoiceOver on macOS and iOS
- [ ] Failure drills: WebGL disabled, forced context loss (`WEBGL_lose_context`), Save-Data, a slow network
- [ ] The CSP decision (D-019) made and the headers verified
- [ ] Deployed to Vercel with the chosen domain
- [ ] `/colophon` published with measured numbers
- [ ] Verified results and remaining limitations written into `HANDOFF.md`

## Parallel work after Phase 1

Two agents can work at once without touching the same files:

| Stream | Paths | Suggested owner |
|---|---|---|
| WebGL | `src/webgl/**`, `src/audio/**`, `src/haptics/**` | Claude |
| DOM and content | `src/components/**`, `src/content/**`, `src/app/**` | Codex |
| Shared, claim first in `HANDOFF.md` | `src/state/**`, `src/design/**`, `docs/**` | Whoever claims it |
