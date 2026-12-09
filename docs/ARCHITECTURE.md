# Technical architecture

Status: Phase 0 plan, written 2026-12-09. No code exists yet. Paths marked "planned" are the intended layout for Phase 1 onward.

## Overview

```
┌──────────────────────────── Next.js App Router (static HTML) ────────────────────────────┐
│  DOM layer: every word, link, control and layout. CSS Modules + design tokens.            │
│  Works alone (Lite mode, no WebGL, no JS-heavy graphics).                                 │
│                                                                                            │
│      writes intent ▼                                      ▲ reads status                    │
│  ┌──────────────────────── experience store (zustand, vanilla) ─────────────────────────┐  │
│  │ prefs · route · section progress · digest bits · pointer · quality tier · readiness │  │
│  └──────────────────────────────────────────────────────────────────────────────────────┘  │
│      reads in frame loop ▼                                ▲ writes status                   │
│  WebGL layer (client only, lazy): one persistent canvas fixed behind the page.            │
│  SceneDirector → FieldSim (CPU springs) → PinField (1 instanced draw) → post → screen     │
└────────────────────────────────────────────────────────────────────────────────────────────┘
Content (typed, validated, verified) feeds both layers. Audio and haptics hang off the store.
```

## Stack and versions

Checked on npm on 2026-12-09. Peer ranges were read from each package's `peerDependencies`.

| Package | Version | Note |
|---|---|---|
| `next` | 16.5.1 | App Router, Turbopack by default. Requires Node ≥ 20.9. |
| `react`, `react-dom` | 19.3.1, pinned `~19.3` | `@react-three/fiber` 9.8.2 requires `>=19 <19.4`. |
| `typescript` | 5.9.3, pinned | What create-next-app 16.5.1 installs (D-033). Latest is 7.0.2; `typescript-eslint` and `eslint-config-next` 16.5.1 require `<6.1.0`. |
| `eslint`, `eslint-config-next` | 10.16.0, 16.5.1 | As create-next-app 16.5.1 installs. npm warns that three plugins bundled by `eslint-config-next` declare ESLint ≤ 9; linting runs cleanly. |
| `three`, `@types/three` | 0.187.0, pinned `~0.187` | `postprocessing` 6.39.6 requires `>=0.168.0 <0.188.0`. Upgrade only together. |
| `@react-three/fiber` | 9.8.2 | |
| `@react-three/postprocessing` | 3.2.2 | Requires fiber ≥ 9.7.0 and postprocessing ^6.36. Phase 3. |
| `postprocessing` | 6.39.6 | Phase 3. |
| `gsap`, `@gsap/react` | 3.15.1, 2.1.2 | GSAP's standard no-charge license; ScrollTrigger ships in the package. |
| `lenis` | 1.3.30 | Wheel smoothing only. |
| `zustand` | 5.1.0 | Vanilla store shared by React and the frame loop. |
| `zod` | 4.6.7 | Content schemas. |
| `vitest` | 5.1.2 | Unit tests. |
| `@playwright/test`, `@axe-core/playwright` | 1.65.2, 4.14.1 | End-to-end, visual and accessibility tests. |

**Deliberately not installed**
- `@react-three/drei` 10.7.9 (compatible): nothing in the plan needs it yet. Add it only for a named component.
- `@react-three/rapier` 2.2.0: springs cover every interaction; no rigid-body physics is needed.
- `detect-gpu` 5.0.70: last published February 2025, fetches benchmark data from a CDN, and misclassifies masked GPUs (the previous attempt's Brave bug).
- `three-custom-shader-material` 6.4.0: we patch materials with a small, tested helper instead (D-014).
- `leva`, `r3f-perf`: optional dev-only tools; check their peer ranges before adding.

**Runtime and tooling:** npm 11. Node 24 LTS ("Krypton", 24.24.0) is pinned in `.nvmrc` and `engines` and installed through nvm (D-031): run `nvm use` in the project. Sanjay's default Node stays 25.2.1 for his other projects. Node 26 LTS ("Lithium") is acceptable once the host supports it.

**Next.js 16 notes:** `cacheComponents` and `partialPrefetching` are on (create-next-app defaults, D-034). The version's own docs live in `node_modules/next/dist/docs/`; read them before using an unfamiliar API. `next dev` maintains a Next.js block at the end of `AGENTS.md`.

## Repository layout (planned)

```
.
├── AGENTS.md  CLAUDE.md  README.md
├── docs/                      VISION, DESIGN, ARCHITECTURE, ROADMAP, DECISIONS, HANDOFF,
│   └── shots/<phase>/         CONTENT, RESEARCH; review screenshots by phase
├── public/                    resume.pdf, posters/, generated icons, .well-known/security.txt
├── scripts/                   generate-mark.ts, render-posters.ts, fetch-github.ts
├── src/
│   ├── app/                   routes only, kept thin
│   │   ├── layout.tsx         fonts, metadata, token CSS, SiteHeader, ExperienceRoot
│   │   ├── page.tsx           home sections
│   │   ├── work/[slug]/  lab/[slug]/  resume/  colophon/
│   │   ├── not-found.tsx  opengraph-image.tsx  sitemap.ts  robots.ts  globals.css
│   ├── components/            DOM UI with CSS Modules; never imports three
│   │   ├── layout/            SiteHeader, SkipLink, SettingsMenu, Toast, Footer
│   │   ├── sections/          Hero, About, Work, Skills, Lab, Record, Contact
│   │   └── ui/                ProofMetric, TextLink, Plate (chamfered button), SplitFlap
│   ├── content/               schema.ts (zod), profile.ts, projects/*.ts, record.ts
│   ├── design/                tokens.ts (single source), motion.ts
│   ├── lib/                   crypto/, a11y/, prefs/, env/
│   ├── state/                 store.ts, events.ts
│   ├── webgl/                 everything that imports three; client only
│   │   ├── ExperienceRoot.tsx capability gate, lazy Canvas
│   │   ├── core/              capabilities, quality, governor, compile, dispose, clock
│   │   ├── field/             FieldSim.ts, wave.ts, sources/, PinField.tsx,
│   │   │                      pinGeometry.ts, pinMaterial.ts
│   │   ├── lighting/          studioEnvironment.ts, lightRig.ts
│   │   ├── camera/            shots.ts, CameraRig.tsx, fit.ts
│   │   ├── director/          SceneDirector.tsx (route + section → field mode + shot)
│   │   ├── post/              Effects.tsx per tier
│   │   ├── lab/               one folder per experiment, each lazy-loaded
│   │   └── shaders/           GLSL chunks as TypeScript strings
│   ├── audio/                 engine.ts, voices/
│   └── haptics/               haptics.ts
└── tests/                     unit/, e2e/, visual/, a11y/, perf/
```

**Boundary rule:** `src/components`, `src/content`, `src/design`, `src/lib` and `src/app` never import `three` or anything under `src/webgl`, except `src/app/layout.tsx`, which mounts `ExperienceRoot` through `next/dynamic` with `ssr: false`. ESLint enforces this with `no-restricted-imports`.

## Rendering and routing

- **Static first.** Every page is statically generated; case studies and lab pages use `generateStaticParams`. GitHub data is fetched at build time and revalidated daily.
- **One persistent canvas.** `layout.tsx` renders the DOM and mounts `ExperienceRoot` once. App Router layouts survive navigation, so the canvas and its GPU resources persist across routes, which makes the Dive transition possible.
- **The 3D never blocks first paint.** `ExperienceRoot` first decides whether to start 3D at all (see Quality), then imports the 3D bundle after first paint (`requestIdleCallback`, 1.5 s timeout).
- **The canvas** is `position: fixed; inset: 0`, `z-index: 0`, `aria-hidden="true"` and `pointer-events: none`. The page scrolls normally above it.
- **Pointer input** does not use R3F's raycasting events. A small tracker listens to `pointermove` and `pointerdown` on `window` (passive), writes normalized position and velocity to the store, and the actuator intersects the camera ray with the field plane analytically.
- **Render on demand.** The canvas uses `frameloop="demand"`. The frame scheduler calls `invalidate()` only while something moves (the simulation is awake, a camera spring has not settled, a wave is pending, an experiment is running). At rest the GPU renders nothing.
- **Route to scene.** `SceneDirector` maps the pathname and the active section to a field mode and a camera shot.

## The DOM–WebGL contract

- **One store** (`src/state/store.ts`, a vanilla zustand store) with slices: `prefs` (sound, haptics, motion, visuals), `route`, `journey` (active section, progress per section), `digest` (input, bits, flipped count, version, wave start), `pointer`, `quality` (tier, DPR), `status` (ready, animating, context lost).
- **Built so far (Phase 1):** `digest` (the exact input, hex, bits, flipped indices, version, `changedAt`), `webgl` (`pending`, `ready`, `lite` or `failed`; the hero hides its 2D spiral when `ready`), and `anchors.heroFigure`, the viewport rectangle of the hero's square slot, published by `useSceneAnchor` so the camera frames the field inside it.
- **The DOM writes intent** (preferences, section progress, digest bits). **WebGL writes status** (ready, tier, context lost).
- **The frame loop reads with `store.getState()`**, never through React hooks, so nothing re-renders per frame. Discrete events (a digest change, a Dive) arrive through `store.subscribe` or the typed emitter in `events.ts`.
- **Anchors.** DOM elements that the scene must respect (the text column, relief labels) register with `useSceneAnchor(id, ref)`. Their rectangles are tracked with `ResizeObserver` and scroll. The camera fit uses them to keep the field clear of text; relief labels are positioned by writing CSS transforms directly in the frame loop.

## The field

### Data model
Struct-of-arrays `Float32Array`s of length N (columns × rows): `height`, `velocity`, `target`, `startTime` (when the wave reaches the pin), `heat`. Static per pin: grid cell, world position, deterministic jitter.

### Simulation (`FieldSim.ts`, pure TypeScript, unit-tested)
- Fixed step of 1/120 s, at most 8 steps per frame.
- Per pin, once `time ≥ startTime`: `a = ω²·(target + actuator − h) − 2ζω·v`, then semi-implicit Euler. Heat decays with a 220 ms half-life.
- Sleeps when the largest velocity and the largest error are both below 1e-3, no wave is pending and the actuator is idle.
- The actuator adds a Gaussian depression around the pointer's hit point, itself driven by the `actuator` spring.
- Estimated cost: about 21,000 pins × 2 steps per 60 Hz frame. Measure in Phase 1; the budget is 3 ms of main-thread time per frame on High, including upload.

### Sources (`field/sources/`)
Pure functions that fill a target `Float32Array` for a grid size:
- `digest(bits)`: 256 Gaussian bumps on a phyllotaxis spiral. Each position's footprint (affected pins and weights) is precomputed per grid size, so an update is a weighted sum.
- `text(string)`: rasterized on an `OffscreenCanvas` at 4× and box-filtered down (the closing name relief).
- `diagram(nodes, edges)`: plateaus for stages and ridges for flow, from project content, with landscape and portrait layouts.
- `terrain(skills)`: massifs per domain, peaks per skill, heights from evidence counts.
- `calendar(days)`: the contribution year.
- `lab(state)`: whatever the running experiment draws.

### Transitions (`wave.ts`)
`field.setTarget(next, { origin, speed })` sets each pin's `startTime` to now plus its distance from `origin` divided by `speed`, plus deterministic jitter. The Work conveyor rasterizes the full strip of project diagrams once and copies a window offset by scroll progress.

### Upload
One `DataTexture` (RG, 32-bit float, nearest filtering): R is height, G is heat. About 166 KB per frame at 192 × 108, uploaded only while awake. The pin vertex shader reads it by instance.

### Geometry (`pinGeometry.ts`)
A square pin with a 45° chamfered top and no bottom face: top quad, four chamfer quads and four sides, 18 triangles, flat normals, plus a `facet` attribute (0 side, 1 chamfer, 2 top). Low tier drops the chamfer (10 triangles). Pins are drawn with one `InstancedMesh`; position comes from `gl_InstanceID`, so there are no per-instance attributes. Frustum culling is off and the bounding sphere covers the whole field.

### Material (`pinMaterial.ts`)
`MeshPhysicalMaterial` (metal, roughness by facet, heat as a reflectance tint toward Heat Blue), extended with a small `patchMaterial` helper on `onBeforeCompile`. Each patch names the three.js chunk it hooks, and the helper throws in development if that chunk is missing, so a three.js upgrade cannot silently break shading.
- **Vertex:** read height and heat, translate the pin, pass heat, facet and cell coordinates on.
- **Fragment:** roughness per facet; heat blends the base colour toward Heat Blue; heightfield occlusion from neighbour heights (gaps and cavities); heightfield shadows by marching 4 to 12 steps toward the key light through the height texture (no shadow maps); a light pool around the relief; and, after colour-space conversion, unlit pins mix into the page's obsidian so the field has no edge.

### Lighting
At start-up a small studio scene of emissive rectangles is turned into the environment with `PMREMGenerator.fromScene` (rerun only when the tier changes). A directional light provides the key; its direction also feeds the heightfield shadows. The plinth is one chamfered box with its own material.

### Camera (`camera/`)
- `shots.ts` defines each shot from `DESIGN.md`: elevation, azimuth, vertical FOV, focus, aperture.
- `fit.ts` computes distance so the field, or a region of it, fits the viewport after subtracting the text column reported by anchors.
- `CameraRig` blends shots by section progress (orientation interpolated on the sphere, FOV linearly) and chases the result through the `camera` spring.

### Post-processing (`post/`, Phase 3)
EffectComposer from `@react-three/postprocessing`, built per tier:

| Tier | Effects |
|---|---|
| High | Multisampling 4, depth of field, bloom (high threshold), grain, vignette, AgX tone mapping |
| Medium | Tilt-shift blur, grain, AgX tone mapping |
| Low | No composer; tone mapping in the renderer |

When the composer runs, renderer tone mapping is off and tone mapping is the last effect.

## The digest pipeline

1. `lib/crypto/sha256.ts`: `digest(text)` (Web Crypto, with a small tested TypeScript fallback for insecure contexts), `toBits`, `diffBits`, `toHex`.
2. Every call carries a sequence number; results older than the latest are dropped, so fast typing never shows a stale hash.
3. The store receives bits, flipped positions, count and a wave start time.
4. The field schedules the wave from the centre, ordered by spiral radius, and sets heat on flipped footprints.
5. The DOM's split-flap readout uses the same wave start and speed to time each character: character *k* holds bits 4k to 4k+3, and its delay is the mean arrival time of those four positions (`nibbleDelayMs`).
6. **Interruption (D-037):** every delay depends only on position, never on which bits flipped, so waves cannot overtake each other. A newer digest replaces pending targets and pending heat; each dot, pin and character changes straight to the newest value when the newest wave reaches it.

## Quality

### Tiers

| Tier | Pins, landscape | Pins, portrait | Pin | DPR cap | Shadow steps | For |
|---|---|---|---|---|---|---|
| 3 High | 192 × 108 (20,736) | 72 × 128 (9,216) | Chamfered | 2.0 | 12 | Apple silicon, discrete GPUs |
| 2 Medium | 144 × 81 (11,664) | 60 × 108 (6,480) | Chamfered | 1.5 | 8 | Integrated GPUs, recent phones |
| 1 Low | 96 × 54 (5,184) | 45 × 80 (3,600) | Plain box | 1.0 | 4 | Older or low-power devices |
| 0 Static | | | | | | Posters and HTML only |

### Choosing a tier
1. **Static** if Visuals is set to Lite, Save-Data is on, WebGL2 is unavailable, a context created with `failIfMajorPerformanceCaveat` fails, or the renderer is a known software rasterizer (SwiftShader, llvmpipe; D-039). `?tier=` overrides everything except a missing WebGL2.
2. **A hint from the GPU name** when the browser exposes it: Apple M-series, NVIDIA and AMD discrete start High; Intel integrated starts Medium; recent phone GPUs start Medium, older ones Low. **A hidden GPU name on a desktop starts High** (the lesson from Brave), and an unknown phone starts Medium.
3. **The governor decides from measured frame time:** the rolling median of the last 60 frames (GPU time through `EXT_disjoint_timer_query_webgl2` where available, otherwise frame intervals). Above 20 ms for 1.5 s it first lowers DPR by 0.25 down to 0.75, then drops a tier. Below 11 ms for 8 s it raises DPR within the tier's cap. It never raises a tier more than once per session, and it never changes tier during the opening or a Dive.
4. A tier change rebuilds the instance count and the height texture; the digest, section and every source recompute at the new resolution.

### Pausing
A hidden tab stops the loop and suspends audio. A field at rest renders nothing. Lab experiments stop when their bench closes.

## Performance budgets

Targets, not results. Nothing is reported as met until it has been measured and recorded in `HANDOFF.md`.

| Metric | Budget | How it is measured |
|---|---|---|
| Largest Contentful Paint | ≤ 2.0 s at p75 on a mid-range phone | Lighthouse mobile profile; real-user data after launch |
| Cumulative Layout Shift | ≤ 0.02 | Lighthouse, Playwright |
| Interaction to Next Paint | ≤ 150 ms, including typing in the digest | Chrome performance trace |
| Route JavaScript before 3D | ≤ 130 KB gzip | `next build` output |
| 3D bundle | ≤ 320 KB gzip | `next build` output |
| Fonts | ≤ 3 files, ≤ 140 KB | Network panel |
| Transfer before 3D starts | ≤ 450 KB | Lighthouse |
| Downloaded 3D assets | 0 KB: everything is procedural | Network panel |
| GPU frame time, High, Apple M3 at DPR 2 | ≤ 10 ms | Timer query or Chrome trace |
| GPU frame time, Medium, Intel integrated | ≤ 14 ms | Same |
| Phones | 60 fps target on recent devices; the governor steps down before sustained drops below 30 | Safari Web Inspector, Chrome remote debugging |
| Main thread per frame (simulation, upload, JS) | ≤ 3 ms on High | `performance.measure` |
| Draw calls | ≤ 12 | `renderer.info` |
| Triangles | High ≤ 400k, Medium ≤ 220k, Low ≤ 60k | `renderer.info` |
| GPU memory | ≤ 96 MB High, ≤ 48 MB phones | `renderer.info` plus buffer sizes |
| Shader compilation | Everything compiled before the opening; no program created after the first frame | `renderer.info.programs` across navigations |
| Idle | 0 frames rendered while nothing moves | Frame counter |

**Measurement protocol**
- Measure in a normal browser window. MCP-driven and automated browsers capped frame rates at 30 fps in the previous attempt, so their numbers are not evidence.
- Record device, browser and version, viewport, DPR and tier. Three runs, report the median.
- Write the results into `HANDOFF.md` and, in Phase 6, into `/colophon`.

## Progressive enhancement and failure

| Layer | What the visitor gets |
|---|---|
| HTML and CSS only | All content and navigation. A `<noscript>` block shows the static digest of `sanjay`. |
| JavaScript, no WebGL (Lite) | Everything above, plus the digest readout and counter, copy-to-clipboard, settings, and static posters of the scene. |
| WebGL tiers | The field. |

Failures fall back without losing content: the 3D import fails, the context cannot be created, or a shader fails to compile, so the site stays Lite and logs the error. On `webglcontextlost` the poster shows immediately; one rebuild is tried on `webglcontextrestored`; a second loss keeps the session Lite. An error boundary around the canvas catches render-loop exceptions.

Posters are AVIF and WebP renders of the real scene per section and orientation, generated by `scripts/render-posters.ts` in Phase 5, with `alt=""` because they are decorative.

## Audio and haptics

- `audio/engine.ts` creates its `AudioContext` only when the visitor turns sound on (a user gesture). Master chain: gain, compressor, limiter. Voices are synthesized (`voices/`). The engine reads field statistics (total motion, its horizontal centroid) at most 30 times a second. It suspends when the tab is hidden and closes when sound is turned off.
- `haptics/haptics.ts` checks for `navigator.vibrate`, plays the patterns in `DESIGN.md`, throttles to one pulse per 120 ms and respects the setting.

## Content model

- `src/content/schema.ts` (zod) defines Profile, Project, Metric, Certification, Achievement and the diagram format.
- **A Metric has a value, a label and a source** (label and link). A Project carries a `verified` record (source, confirmed by Sanjay, date). Projects are `featured`, `index` or `hidden`.
- **The build fails** when a metric lacks a source, a project lacks its `verified` record, or a featured project lacks a required field. This is how "show the proof" is enforced.
- Skills are derived from the stacks that projects declare; terrain heights are those counts.
- The text itself comes only from `docs/CONTENT.md`.
- GitHub data: a server-side fetch at build time (GraphQL `contributionsCollection` and public repositories), revalidated every 24 h, with a token in a server-only environment variable (`GITHUB_TOKEN`, never `NEXT_PUBLIC_`). If the fetch fails, the section degrades; it never shows estimated numbers.

## SEO and metadata

- Next.js Metadata API per route: title, description, canonical URL, Open Graph and Twitter cards with generated images.
- JSON-LD `Person` on the home page with verified fields only (name, URL, `sameAs` for GitHub and LinkedIn, `alumniOf` VIT). Case studies add `SoftwareSourceCode` with `codeRepository` when the repository is public.
- `sitemap.ts`, `robots.ts`, `lang="en"`, one `h1` per page, descriptive link text.

## Security and privacy

- No cookies, no analytics, no third-party scripts, no runtime requests to other origins (fonts are self-hosted at build).
- Response headers from `next.config.ts`: Content-Security-Policy, Strict-Transport-Security, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and `frame-ancestors 'none'`.
- **Open decision (D-019):** a strict script policy without `'unsafe-inline'` needs per-request nonces, which turns static pages dynamic. Phase 6 measures the cost of nonce-based rendering against static pages with a weaker script policy, and records the choice.
- `/.well-known/security.txt` (RFC 9116): contact, an expiry under a year away, preferred language.
- Text typed into the digest is never sent, logged or stored.
- `GITHUB_TOKEN` is read-only and lives only in the build environment.
- The lockfile is committed; CI runs `npm audit --omit=dev`.

## Accessibility implementation

- Reduced motion is read from `matchMedia('(prefers-reduced-motion: reduce)')` and the site's setting, combined in the store; both the DOM (GSAP `matchMedia`) and WebGL read it.
- Overlays make the page behind them `inert` and return focus on close.
- Live regions: one polite region for the digest counter and toasts.
- Navigation moves focus to the target section's heading.
- Every 3D visual has a DOM equivalent (see `DESIGN.md`, Accessibility rules).

## Testing

| Kind | Tool | Covers |
|---|---|---|
| Unit | Vitest | Spring convergence and stability at large time steps, sleep detection, wave ordering and timing, SHA-256 against known vectors (`""`, `"abc"`, `"sanjay"` = `021fb044…7fa7`), bit diffing, spiral spacing, source bounds, tier selection tables, content schemas |
| End-to-end | Playwright | Anchors and navigation; the recruiter path (résumé and email in at most three interactions); case studies; Lite mode; reduced motion; WebGL disabled; keyboard-only; 404 |
| Visual | Playwright screenshots | Each section at 1440 × 900, 1280 × 800, 768 × 1024 and 390 × 844, in forced tiers, reduced motion and Lite. A `?freeze` mode fixes time, jitter and grain for stable images. |
| Accessibility | axe, contrast sampling | Every route and mode with no serious or critical violations; text over the canvas meets contrast |
| Performance | Chrome traces, `renderer.info` | Frame time, draw calls, triangles, no new shader programs after navigation, stable memory after visiting ten routes |

CI (GitHub Actions, once the repository exists): lint, type-check, unit tests, build, end-to-end and accessibility in Chromium. Visual diffs are advisory until Phase 5.

## Deployment

Vercel: production from `main`, a preview per pull request, Node 24, `GITHUB_TOKEN` in the build environment, security headers from `next.config.ts`, daily revalidation for GitHub data. The domain is still to be chosen.

## Shader conventions

- GLSL ES 3.00 (WebGL2), kept as TypeScript modules that export strings tagged `/* glsl */` for editor highlighting: `src/webgl/shaders/<feature>/<name>.glsl.ts`. No bundler loader is needed.
- Chunks are small, pure, commented functions (for example `float heightfieldAO(...)`), composed into material patches.
- Naming: uniforms `u`, varyings `v`, attributes `a`, constants `UPPER_SNAKE`. No unexplained magic numbers.
- `highp` in vertex shaders and wherever the height texture is sampled.
- Every patch names the three.js chunk it hooks.
- Claude reviews new or changed GLSL with the `parallax-threejs:shader-reviewer` agent before running it.

## Resource lifecycle

- Everything under `src/webgl` that allocates GPU or audio resources has an owner with `dispose()`. R3F disposes what it declares; manual objects (height texture, PMREM targets, the studio scene, composer passes) are disposed in effect cleanups.
- No allocations inside the frame loop: scratch vectors and arrays are created once.
- Event listeners are registered with an `AbortController` signal and removed together.
- After a tier change or ten route changes, `renderer.info.memory` returns to its baseline. A test checks this.
