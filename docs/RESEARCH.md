# Research: reference sites and the previous attempt

Phase 0 research, done on 2026-12-09 in the Claude desktop app's built-in browser (Chromium, Apple M3, DPR 2, viewports 1024×768 and about 493×780). Stack facts come from inspecting the live pages (`window.__THREE__`, loaded fonts, scripts, DOM). Load times seen in that browser pane are not benchmarks and are not quoted as such.

The purpose is to extract principles, not to copy. Nothing in this project may reuse these sites' assets, layouts or signature interactions.

## igloo.inc

**Observed**
- three.js r165, one Vite bundle, a custom engine. Geometry ships Draco-compressed (`.drc`), textures as KTX2, audio as Ogg, decoders as WASM.
- The DOM is almost empty: one `#webgl` container and no text content. All type is drawn in WebGL.
- IBM Plex Mono is the only web font. The loader is a dotted line on a flat grey-blue ground.
- The loading state is the world being built: a wireframe igloo and a web of lines resolve into a photoreal snow terrain.
- Scrolling drives one continuous camera. The igloo's blocks lift apart with small numbered tags, scrambled mono text resolves in a corner, a whiteout fog carries the camera to the next scene, and each portfolio company appears as an object frozen inside a block of ice with HUD callouts (leader lines, coordinates, a date, "click to explore").
- Sound is off by default, with a persistent toggle.

**Principles worth taking**
- One world, one material, one palette (ice, snow, cold light). Everything belongs to it.
- Content lives inside the world as objects, not as cards laid over it.
- The loader is part of the story.
- Monochrome with light as the only colour: realism comes from materials and lighting, not from hue.

**Limits and things to avoid**
- No DOM text: screen readers, search engines and copy-paste get nothing.
- Content is only reachable by travelling the whole journey.
- Scrambled text and HUD callouts are now the genre's shared vocabulary; used as decoration they read as a template.
- Snow, ice and crystals are this site's identity.

## lusion.co

**Observed**
- three.js r158. Fonts: Aeonik (400, 500), IBM Plex Mono and a custom LusionMono.
- Light interface on a pale lavender-white ground. Real DOM text throughout.
- A percentage loader with rolling digits.
- The hero is a statement paragraph above a rounded-rectangle WebGL viewport filled with glossy, physically simulated cross-shaped objects in one saturated blue, white and black. The pointer pushes them; they have weight.
- "Scroll to explore" sits between small "+" registration marks, followed by a very large two-line statement and body copy.
- At narrow widths the layout is recomposed (stacked, resized type), not scaled down.

**Principles worth taking**
- 3D framed inside an editorial layout reads as content, not wallpaper.
- Interaction with mass and inertia feels physical and invites play without instructions.
- Colour is confined to the 3D objects; the interface stays neutral.
- Text stays in the DOM.

**Limits and things to avoid**
- Pill buttons, the rounded viewport and the toy-like objects are the studio's signature.
- Long loader before anything useful appears.

## studiolumio.com (partial)

**Observed**
- Next.js App Router, three.js r174. Fonts: Oswald 700 (condensed capitals) and Geist Sans. Near-black ground with an acid-lime accent.
- An entry gate offers "Enter with sound" or "Enter without sound". The gate also says that continuing counts as consent to analytics cookies, so the site was not entered: accepting consent on Sanjay's behalf needs his explicit permission.
- A full-viewport WebGL canvas waits underneath the gate.

**Principles worth taking**
- Offer audio as an explicit choice instead of guessing.
- Next.js with three.js is a proven combination for this genre.

**Limits and things to avoid**
- Tying entry to consent, and gating all content behind an entry screen.

**Not inspected:** scenes, scroll behaviour, transitions and the work pages. These can be inspected if Sanjay agrees to accept the site's analytics cookies in the isolated browser.

## bruno-simon.com

**Observed**
- three.js r187 in a browser that exposes WebGPU (`navigator.gpu`). Vite bundle. Fonts: Nunito, Pally, Amatic SC.
- No DOM text content.
- The document title is animated: an emoji car drives across the browser tab.
- While loading, the world materializes as glowing outlines, then settles into a small diorama (a red truck, stylized foliage, a lamp post, a fence) with a handwritten "click to start" and a sound icon.
- Navigation is play: you drive a vehicle around a stylized island with physics.

**Principles worth taking**
- Agency is the most memorable thing a site can offer.
- Small details (the tab title) create delight at almost no cost.
- A stylized look lets performance and identity coexist.

**Limits and things to avoid**
- Game navigation hides content from someone who has two minutes.
- The concept is iconic: any vehicle or game world would read as a copy.

## minhpham.design

**Observed**
- three.js r137 with Lenis smooth scroll and a custom cursor (`no-system-cursor`).
- Fonts: Avant Garde (bold, tight tracking) and Nunito Sans. Near-black ground, warm beige text, an orange-red accent.
- A mascot loader with a radial progress arc, then a START button.
- The hero is an oversized stacked headline over a dark portrait of the designer. A cursor-driven circle reveals an alternate portrait, and scrolling swaps him into a VR headset. A vertical "Sound on" label sits at the edge.
- Real DOM text and a long native scroll.

**Principles worth taking**
- The person is present: identity carried by a portrait and a voice.
- Type used as image, at a scale that commits.
- One hero idea, carried through by motion that responds to the visitor.

**Limits and things to avoid**
- Cursor-reveal masks and custom cursors are common to the genre and are this site's signature.
- Colouring one word of a headline is a template tell.

## What the five have in common

1. **One idea, one world.** Each site commits to a single world and never leaves it.
2. **The loader is part of the story,** but every one of them makes the visitor wait 10 to 30 seconds before anything useful appears. A recruiter will not.
3. **Content inside the world** (Igloo) is the strongest pattern; **text in the DOM** (Lusion, Minh Pham) is the responsible one. We do both: objects in the world, words in the DOM.
4. **Sound is opt-in** everywhere.
5. **The genre's shared dialect** is mono HUD labels in capitals, scrambled text, pill buttons, custom cursors and cursor reveals. Using it would make this site look like the references, so we avoid it (see `DESIGN.md`, "Default check").
6. **Narrow screens are recomposed,** not shrunk.
7. **Personality is what people remember:** Bruno's humour, Minh Pham's face. Sanjay's personality, as his work shows it, is precision and verifiability. We express it through an interaction that does something real (the digest), not through jokes.

## The previous attempt: `~/Desktop/portfolio-kit` (Nov to Dec 2026)

Read on 2026-12-09 from its `README.md`, `MEMORY.md`, `docs/ART_DIRECTION.md` and `docs/CONTENT.md`. It is not part of this repository.

**What it was:** "one continuous real-time 3D world", a story of chaos, signal, intelligence and singularity carried by one GPU particle field, with a black hole, an asteroid corridor, a Blender-scripted machined core and per-project monuments. Palette "Ember" (accent `#FF5A1F` on `#05060A`), type Clash Display with JetBrains Mono. Built in five plans and deployed to Vercel.

**Lessons we keep**
- Frame rates in MCP-driven or automated browsers were capped at 30 fps. Measure performance in a normal browser window.
- Shaders compiled the first time an object came into view and froze the page. Precompile everything before the opening plays.
- Changing light counts or instance colours at runtime forced recompiles. Keep material variants fixed.
- Brave hides the GPU name, so GPU-name tiering dropped a fast Mac to the lowest tier. Tier by measured frame time, not by GPU name alone.
- Each added effect (haze, shafts, dust, rocks, black-hole gas) cost frame time without making the story clearer. The new brief asks for restraint.

**Sanjay's recorded feedback (respect it)**
- No empty stretches of scroll and no black frames: treat them as defects, not pacing.
- Content only from his résumés and GitHub. No unnecessary skills: show only what a project or a certification proves.
- He liked igloo.inc-level realism, moving "inside" a project when opening it, machined objects, and the sound design.
- He is learning AI/ML and wants to become an AI engineer. He joined VIT in July 2024.
- No `Co-Authored-By: Claude` line in commits.

**What we carry over:** the verified content inventory (now `docs/CONTENT.md`) and the lessons above.
**What we leave behind:** particles, the space setting, the black hole, the Ember palette, Clash Display and JetBrains Mono. The new site must not look like a second version of the first.

## Comparison with portfolio-kit (2026-12-09)

Both rendered on the same Apple M3 GPU at 1440 × 900 (screenshots in the session scratchpad; not committed). Scores out of 10 are Claude's judgement for Sanjay's question "is this one better in terms of UI?".

| | portfolio-kit | Bitfield (hero only) |
|---|---|---|
| First-glance spectacle | 8 | 6 |
| Originality | 5 | 8 |
| Connection to his work | 4 | 9 |
| Typography and hierarchy | 6 | 8 |
| Clarity | 5 | 8 |
| Interaction that means something | 5 | 8 |
| Works without 3D, accessibility | 6 | 9 |
| Performance headroom | 4 | 8 (by design, unmeasured) |
| Completeness | 9 | 2 |

portfolio-kit's hero sets an all-caps headline over a particle sphere with a glowing core and lens flare, framed by monospace status text (scene numbers, coordinates, a clock); its project scenes float asteroids around glowing plinths. It is complete and impressive, but its vocabulary is the genre's, and its visuals are metaphors unrelated to the work. Bitfield's direction is stronger on every axis except spectacle and completeness; D-044 and the opening address the first, Phases 2 and 3 the second.
