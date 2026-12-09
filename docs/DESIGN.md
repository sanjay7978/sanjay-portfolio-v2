# Design system and art direction

Status: Phase 0 proposal, written 2026-12-09. Token values are starting points to be tuned against real renders in Phase 1; any change to a token is made here first, then in `src/design/tokens.ts` (planned).

## Principles

1. **One bold thing.** The field is the only spectacle. Everything around it is quiet, exact and legible.
2. **Show the proof.** Every number carries its source. Every visual in the scene carries data.
3. **Motion answers input.** One orchestrated moment, the opening. All other motion responds to scroll, pointer, keys or touch.
4. **Matter, not effects.** Every effect must be explainable as light, material, optics or a spring. If it cannot be, it does not ship.
5. **Words live in the DOM.** The scene never carries text a person needs to read.
6. **Quiet frames are designed; empty frames are bugs.**
7. **Machined, not rounded.** Edges are chamfered, on the pins and in the interface.

## Default check

Generic choices this genre and AI-generated sites fall into, and what this design does instead.

| Default | Decision here |
|---|---|
| Tinted near-black page with one bright accent | Obsidian is required by the brief, so it is treated as a material: the page is a lit studio and its darkness is light falloff. The accent is a physical phenomenon (thin-film heat tint) with one meaning: something changed, is active or has focus. |
| Monospace for small labels | Mono appears only for machine data: hashes, code, identifiers. Labels use Archivo, slightly narrow, in sentence case. |
| All-caps eyebrows above headings, letter-spaced capitals | None. Sentence case everywhere. |
| Numbered sections (01, 02, 03) | None. The journey uses names; the content is not a sequence to count. |
| Cards, bento grids, drop shadows, pills | None. Projects are editorial spreads beside their reliefs. Controls are chamfered plates. Depth comes from the scene. |
| Fade-and-slide-up on every section | None. Body text holds still; display titles fade once, in sync with the field. |
| Scrambled text, HUD chrome, leader lines | None, except labels on project reliefs that name real system stages. Digests use a split-flap change where only changed characters turn. |
| Count-up numbers | None. They pretend to compute something they do not. |
| Custom cursor, cursor-reveal mask, magnetic buttons | None. The native cursor stays; the field shows the pointer's position physically. |
| Middle-dot metadata strings, arrows appended to links | None. Metadata uses lists and line breaks; links are underlined words. |
| Decorative gradients | None. Gradients exist only as physical light falloff in the scene, or as a functional scrim behind text where composition cannot guarantee contrast. |

## Colour

Core palette: **Obsidian, Graphite, Titanium, Pearl, Heat Blue.** Contrast ratios below were computed with the WCAG 2 formula on 2026-12-09.

| Token | Hex | Role | Contrast on obsidian |
|---|---|---|---|
| `obsidian` | `#08090B` | Page ground and scene void | |
| `graphite` | `#16181C` | Raised surfaces: menus, sheets, toasts | |
| `graphite-2` | `#202328` | Hovered and pressed surfaces | |
| `steel` | `#5C6168` | Non-text boundaries, inactive icons. Never small text. | 3.19 |
| `titanium-dim` | `#7E838A` | Captions, sources, tertiary text | 5.22 (4.66 on graphite) |
| `titanium` | `#A3A7AD` | Secondary text | 8.24 |
| `pearl` | `#E9E7E1` | Primary text | 16.11 |
| `heat-blue` | `#5B78FF` | Focus, active state, selection, "changed" | 5.29 (4.72 on graphite) |
| `heat-blue-light` | `#8FA2FF` | Accent text on graphite where needed | 8.33 (7.43 on graphite) |

**Rules**
- Heat Blue covers less than 1% of the interface in any frame and always means changed, active or focused. It is never a fill for large areas and never decoration.
- Selection: obsidian text on heat blue (5.29:1).
- Focus ring: 2 px heat blue, 2 px offset. Over bright scene areas, add a 1 px obsidian inner ring so the indicator keeps 3:1 against whatever is behind it. Underlined text fields use a 2 px heat-blue underline instead of the ring.
- The physical Heat Blue is darker and iridescent; the interface value is lifted so it meets contrast. Both mean the same thing.

**Scene colour**
- Titanium pins: metal, base reflectance (linear RGB) about (0.55, 0.53, 0.50).
- Plinth: anodized graphite aluminium, base about (0.035, 0.037, 0.042), metal, roughness 0.45.
- Heat tint: a pin that just changed state blends its metal reflectance toward Heat Blue (85% at full heat), so the tint appears only where light catches the metal. Heat starts at 1 and halves every 220 ms. Physical thin-film iridescence rendered green-teal at practical settings (D-041).
- Light colour temperatures: key 5200 K, rim 7500 K, studio softboxes 5600 K. No coloured lights.
- The void is obsidian. Fog, if any, is obsidian. Nothing in the scene is tinted for mood.

## Typography

Two families from one foundry (Omnibus-Type), both under the SIL Open Font License, self-hosted at build time through `next/font/google`. Axes verified against Google Fonts metadata on 2026-12-09.

- **Archivo**, variable: width 62 to 125, weight 100 to 900. Everything people read.
- **Chivo Mono**, variable: weight 100 to 900. Machine data only.

Neither appears on the reference sites (they use IBM Plex Mono, Aeonik, Oswald, Geist, Nunito, Avant Garde) or in the previous attempt (Clash Display, JetBrains Mono).

| Role | Family and axes | Size | Line height | Tracking | Used for |
|---|---|---|---|---|---|
| Display XL | Archivo, width 125, weight 260 | `clamp(4.5rem, 9.5vw, 11rem)` | 0.9 | -0.03em | The name in the hero, nowhere else |
| Display L | Archivo, width 115, weight 300 | `clamp(2.75rem, 5.6vw, 5.25rem)` | 0.96 | -0.02em | Section titles, project names in Work |
| Heading | Archivo, width 100, weight 450 | `clamp(1.5rem, 2.4vw, 2.25rem)` | 1.1 | -0.01em | Case-study section heads |
| Lead | Archivo, width 100, weight 350 | `clamp(1.25rem, 1.55vw, 1.5rem)` | 1.4 | -0.005em | Introductions, one-liners |
| Body | Archivo, width 100, weight 400 | 1.0625rem (17 px) | 1.55 | 0 | Paragraphs, at most 68 characters per line |
| Small | Archivo, width 90, weight 450 | 0.875rem (14 px) | 1.45 | 0.005em | Captions, sources, metadata |
| Data | Chivo Mono, weight 400 | 0.9375rem (15 px) | 1.5 | 0 | Hashes, code, identifiers |
| Data large | Chivo Mono, weight 300 | `clamp(1rem, 1.3vw, 1.25rem)` | 1.3 | 0.02em | The hero's digest readout |

**Scale.** Fixed steps follow the classical typographic scale: 12, 14, 16, 18, 21, 24, 36, 48, 60, 72 px. Display sizes interpolate fluidly above 72 px.

**Rules**
- Sentence case for everything: navigation, buttons, labels, headings.
- Width is part of the language: wide for display (calm, spatial), normal for reading, slightly narrow for small text. Body width never animates.
- No single highlighted word in a headline, no italic emphasis in display type.
- Metrics in tables use tabular figures. Confirm Archivo's `tnum` feature in Phase 1; if it is missing, tabular columns use Chivo Mono.
- Links are underlined words (1 px, offset 0.2em). On hover and focus the underline thickens to 2 px and turns heat blue. No arrows.

## Layout

- **Grid:** 12 columns at 1280 px and up, 8 columns from 768 px, 4 columns below. Margins `clamp(20px, 4vw, 64px)`, gutters `clamp(16px, 1.6vw, 28px)`.
- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192 (`space-1` to `space-11`).
- **Breakpoints (px):** 480, 768, 1024, 1280, 1600.
- **Alignment:** left-aligned and ragged right. Never justified, never centred paragraphs. Text lives in the left five or six columns; the field owns the right and lower parts of the frame. The object is the counterweight to the type.
- **Shape:** layout has square corners; controls have 4 px chamfers (`clip-path: polygon(...)`, or CSS `corner-shape: bevel` where supported). No pills, no rounded cards, no drop shadows.
- **Layers (z-index):** canvas 0, page 10, header 20, menus and sheets 30, toasts 40, skip link 50.
- **Text over the scene:** each camera shot is composed around its text column so text sits over the void or over quiet parts of the field. Playwright samples rendered pixels behind every text box and fails the build below 4.5:1 for body text and 3:1 for display text. Where a composition cannot guarantee it, a functional obsidian scrim of at most 40% sits behind that text block.

### Wireframes

Desktop hero, 1440 × 900:

```
┌────────────────────────────────────────────────────────────────────────┐
│ R Sanjay                       Work   About   Lab   Résumé   Contact  ♪ │
│                                                                        │
│ Sanjay                                                                 │
│ I'm learning AI/ML to become an AI engineer, and I learn               │
│ it by building systems that measure themselves.                        │
│ See the work    Résumé    Email                 ┌──────────────────────┤
│                                  ╱╲╱╲ pin field, raking light, the     │
│                              ╱╲╱╲╱╲╱╲ phyllotaxis relief of the digest │
│                          ╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲ │
│ Type anything to hash it                                               │
│ [ sanjay                    ]                                          │
│ 021fb044 d1c216bc 015a04fc e9067ffb 109253 ...                          │
│ 122 of 256 bits set                                                    │
└────────────────────────────────────────────────────────────────────────┘
```

Phone hero, 390 × 844:

```
┌──────────────────────────┐
│ R Sanjay            Menu │
│                          │
│ Sanjay                   │
│ I'm learning AI/ML to    │
│ become an AI engineer,   │
│ and I learn it by        │
│ building systems that    │
│ measure themselves.      │
│ Work   Résumé   Email    │
│   ╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲     │
│  ╱  portrait field, 60  ╲│
│  ╲  by 108 pins          ╱│
│   ╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱     │
│ Type anything to hash it │
│ [ sanjay               ] │
│ 021fb044 d1c216bc ...    │
└──────────────────────────┘
```

A project in Work, desktop:

```
│ Kelvin                                  ┌──────────────────────────────┤
│ A hand-written C++17 compiler that      │  relief: one sentence splits │
│ turns IoT rules, in its own language    │  into four code generators;  │
│ or plain English, into checked code.    │  stage names are DOM labels  │
│                                         │  anchored to each plateau    │
│ 96.7% of English rules correct when     └──────────────────────────────┤
│ checked, against 90.0% unchecked                                       │
│ Source: evaluation on 30 rules                                         │
│ Read the case study    Code                                            │
```

Case study:

```
│ All work                                                               │
│ Kelvin                                                                 │
│ One-liner                                                              │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ the project's relief; plateaus warm as the reader reaches each step│ │
│ └────────────────────────────────────────────────────────────────────┘ │
│ Role, team, timeline, stack, links (a definition list)                 │
│ Problem                                                                │
│ Approach (ordered steps, each tied to a plateau)                       │
│ Hardest problem                                                        │
│ Results, each with its source                                          │
│ What I'd do differently                                                │
│ Media                                                                  │
│ Next project                                                           │
```

## Identity

- **Wordmark:** "R Sanjay" in Archivo, width 100, weight 500, at header size.
- **Hero name:** "Sanjay" in Display XL. Whether the hero says "Sanjay" or "R Sanjay" is Sanjay's call.
- **Mark:** the digest spiral. 256 dots on a golden-angle (137.508°) spiral, filled for each 1-bit and drawn as a ring for each 0-bit of `sha256("sanjay")`. Generated as SVG by a build script, so it is reproducible and changes only if the input string changes. Used for the favicon, the Apple touch icon, Open Graph images and the 404 page.
- **Open Graph images:** obsidian ground, the mark on the right, the page title in Archivo, generated at build time.
- **Voice:** plain, specific, first person for Sanjay's own statements, active voice. No "passionate", "cutting-edge" or "innovative", no exclamation marks.

## Materials, light and camera

### The object
- Square pins on a 1-unit pitch, 0.9 units wide (0.1 gap), travel from -1 to +6 units, top edges chamfered 0.08 units at 45°.
- Mounted in a chamfered plinth of anodized graphite aluminium whose top sits 0.5 units below the pins' rest height. The plinth stays hidden in the hero; it is revealed in the closing Monolith shot.
- Pin finishes: tops brushed (roughness 0.22, anisotropy 0.5 along the field's x axis), chamfers polished (0.10), sides bead-blasted (0.38). One material; the finish is chosen per vertex by a facet attribute.
- Field resolution per quality tier is defined in `ARCHITECTURE.md`.

### Light
- A black studio. The key comes low (about 28°) from the front left: every pin top is flat, so the relief reads through lit sides, dark sides and cast shadows. A high front strip lights the chamfers that face the camera; the overhead panel is very dim so tops reflect darkness; a low rim strip behind adds edge highlights.
- The light is a pool (D-040): full strength over the relief, falling to nothing at 1.32 times its radius, and unlit pins take the page's obsidian, so the bed shows no edge. The hero camera frames the relief disc, not the whole field, inside the DOM slot.
- The environment is generated at start-up from emissive rectangles (no HDRI download). The key is also a directional light, used by the pin shader's heightfield shadows.
- Tone mapping: AgX, exposure 1.0, to be A/B tested against Khronos PBR Neutral in Phase 1.

### Camera shots
Vertical field of view in degrees. Aperture only matters on tiers with depth of field.

| Shot | Elevation | Azimuth | FOV | Focus and aperture | Used in |
|---|---|---|---|---|---|
| Plan | 88° | 0° | 20 | Centre, f/16 | First frame of the opening |
| Raking | 32° | -10° | 30 | Relief centre, f/2.8 | Hero |
| Horizon | 9° | 0° | 26 | 30% into the field, f/1.8 | Introduction |
| Dolly | 38° | -6° | 32 | Travelling relief, f/2.8 | Work (trucks along x) |
| Contour | 58° | -18° to +18° with scroll | 34 | Terrain centre, f/4 | Skills |
| Bench | 89° | 0° | 14 | Centre, f/16 | Lab (near orthographic) |
| Ledger | 24° | -24° | 28 | Current week, f/2.8 | Record (trucks along x) |
| Monolith | 20° | 30° | 24 | Whole object, f/5.6 | Contact |
| Dive | path into a project's well | | 32 to 22 | Well floor | Opening a case study |

Camera rules: no roll, no handheld shake, level horizon, at most 30°/s of rotation, at most 12° of FOV change per shot change, one dominant axis per move.

### Lens and post-processing
- Depth of field: physically based bokeh on High; a cheaper tilt-shift style blur on Medium; none on Low.
- Bloom: high threshold, so only heat tint and specular glints bloom.
- Grain: 3 to 4%, with blue-noise dithering to prevent banding in dark gradients.
- Vignette: subtle.
- Never: chromatic aberration, lens flares, glitch, scanlines.

## Motion design system

### Principles
- One orchestrated moment (the opening). Everything else answers input.
- Weight, not bounce. Springs are critically damped or slightly under-damped. No back, elastic or bounce easing anywhere.
- Continuity. Every change starts from a cause (the pointer, a keystroke, a section boundary) and travels outward from it as a wavefront.
- Text holds still.

### Tokens

**Durations (ms):** `instant` 80, `fast` 160, `base` 280, `slow` 560, `wave` 1100 (centre to edge of the field), `camera` 1200 (shot changes not driven by scroll), `opening` 2400.

**Easings**
- `out` `cubic-bezier(0.22, 1, 0.36, 1)`: things arriving.
- `inOut` `cubic-bezier(0.65, 0, 0.35, 1)`: camera moves and the Dive.
- `in` `cubic-bezier(0.55, 0, 1, 0.45)`: things leaving (rare).
- `linear`: scroll-driven values. Springs do the smoothing.

**Springs** (natural frequency ω in rad/s, damping ratio ζ; integrated with a fixed 120 Hz step so they behave the same at any frame rate):

| Spring | ω | ζ | Feel |
|---|---|---|---|
| `pin` | 16 | 0.78 | A mass with friction: a slight overshoot, settled in about 0.4 s |
| `actuator` | 24 | 0.9 | The pointer's influence: quick, firm |
| `camera` | 3.5 | 1.0 | Heavy and smooth, never overshoots |
| `ui` | 20 | 0.9 | Toasts, sheets, menus |

**Wavefront:** each pin waits `distance / speed` before moving toward its new height, with speed set so the wave crosses from centre to edge in `wave` ms, plus a deterministic ±30 ms jitter derived from the pin index so the front looks physical, not mechanical.

### Scroll to animation
1. Native scroll; Lenis smooths wheel input only (lerp 0.1). Touch scrolling stays native.
2. ScrollTrigger reports each section's progress from 0 to 1. Nothing is pinned.
3. Progress selects and blends camera shots and field-mode parameters.
4. The camera and parameters chase those targets through springs, which gives weight without lag that feels broken.

### Text
- Body text never animates.
- Display titles fade in over `base` with `out` when the field's wavefront reaches them. No slide, no blur, no per-letter splitting.
- The digest uses a split-flap change: only changed characters turn, 90 ms per flip, 14 ms stagger left to right, synced to the wave.
- Numbers never count up.

### Feedback
Visible response within 80 ms of any input: pins under the pointer, focus rings, pressed states.

### Priorities under load
Shed in this order: idle camera drift, grain, bloom, depth of field, heightfield shadow quality, pin density, device pixel ratio. Content and response to input are never shed.

### Reduced motion
Applies when the operating system asks for it or the site's Motion setting is Reduced.
- Camera cuts between shots with a `fast` crossfade.
- No wavefronts: pins step to their targets over 120 ms.
- No opening sequence, no idle drift, no smooth-scroll library.
- Lab experiments start paused.
- The digest changes instantly, without split-flap.
- The Dive becomes a fade.
- Typing still updates the relief: it is information, not decoration.

## Interaction design

### I-1 Pointer actuator
- **Trigger:** the pointer over the visible field (hit-tested analytically against the field plane, not by mesh raycasting).
- **Response:** pins within a radius of 8 pins (5 on phones) sink by up to 2.8 units with a Gaussian falloff; pressing deepens it to 4.0 (enlarged after the first renders, D-044); pointer velocity leaves a short wake (about 120 ms). Driven by the `actuator` spring.
- **Touch:** engages only when a touch starts on the field in the hero or the Lab and holds for 180 ms. Otherwise the touch scrolls the page (`touch-action: pan-y`).
- **Accessibility:** decorative, carries no information, needs no keyboard equivalent.

### I-2 Digest
- **Control:** a real `<input type="text">` prefilled with `sanjay`, label "Change one character, or type anything", helper "SHA-256, computed in your browser. Nothing you type leaves this page." `maxlength` 512, at least 16 px text so iOS does not zoom.
- **On every input event** (and on `compositionend` for IME input): encode as UTF-8, hash with `crypto.subtle.digest('SHA-256')`, read the 256 bits most significant first, compare with the previous bits, mark the flipped positions.
- **Field:** bit *i* sits at spiral position *i*, radius `c·√(i + 0.5)`, angle `i × 137.50776°`, centre outward. A 1-bit raises a Gaussian dome of 2.6 units; a 0-bit leaves a shallow dimple of 0.8. Width σ is 0.42 of the nearest-neighbour spacing. Flipped positions get heat 1 and their wave delay grows with radius, so every change spreads from the centre.
- **What is hashed:** exactly the field's text, including the empty string (D-036). Nothing falls back to the seed.
- **Readout, in order of weight:** the result line in Lead size ("One character changed 126 of 256 bits" for a single replaced, inserted or deleted character, otherwise "N of 256 bits changed"; at rest on the seed, "122 of 256 bits are 1"); the hex digest (split-flap); a note ("To check a file, compare its hash with a trusted copy. Any change flips about half the bits.", or "That is the hash of an empty input."). The note always reserves three lines, so the first edit never moves the input.
- **Figure caption:** "Each dot is one bit of the hash, from the centre out: filled for 1, a ring for 0." With the 3D field: "Each pin is one bit … raised for 1, sunk for 0."
- **Interrupted waves:** every dot, pin and hex character has a fixed delay set by its position on the spiral, so a newer wave never overtakes an older one; each element changes from what it currently shows to the newest digest when the wave reaches it (D-037).
- **Screen readers:** a polite live region announces the counter, at most once every 1.5 s.
- **Reset:** Escape restores `sanjay` and the resting result line; the live region says "Back to sanjay." Clearing the field shows the empty-string hash.
- **Layout:** on desktop the panel and the figure share a bottom edge (input, field, result on one line of sight); on phones the figure shrinks to 264 px so the input and its privacy line are above the fold at 390 × 844; below 22 rem the hex readout wraps to two groups per row.
- **Failure:** where `crypto.subtle` is unavailable (an insecure context such as a LAN IP in development), a small tested JavaScript SHA-256 takes over.

### I-3 Section navigation
Header links go to anchors. The active section's link carries `aria-current="true"`. After navigating, focus moves to the section heading (`tabindex="-1"`).

### I-4 Dive (opening a case study)
- **Sequence:** 0 to 350 ms the project's well opens; 200 to 900 ms the camera descends; at 700 ms the route changes; 900 to 1300 ms the camera rises above the same relief on the case-study page while its content fades in over `base`.
- **Back and forward** play the reverse.
- **Modified clicks** (new tab, middle click) behave normally.
- **Slow network:** the camera holds inside the well, between graphite walls, until the page is ready. Never a black frame.
- **Reduced motion:** a fade.

### I-5 Skill focus
Hover, focus or tap a skill: its peak rises 1.2 units and holds heat 0.6; the projects that use it are highlighted.

### I-6 Lab experiment
"Open" expands the experiment to the full viewport over `slow`, moves focus inside, and updates the URL to `/lab/[slug]`. Escape or Close restores the page and returns focus to the trigger. Each experiment lists its keyboard controls.

### I-7 Copy email
Writes to the clipboard, shows the toast "Email copied" for 2.4 s through a polite live region, sends a small wave through the field and a haptic tick if haptics are on. If the clipboard is refused, the address is selected and the toast says "Press Ctrl+C or Cmd+C to copy".

### I-8 Settings
- A Sound toggle in the header (`aria-pressed`, off by default, remembered).
- A Settings menu with Motion (Auto follows the operating system, or Reduced), Visuals (3D on, or Lite: no WebGL) and, only on devices that support vibration, Haptics (off by default).

### I-9 Keyboard
Tab order follows the DOM. Focus is always visible. Escape closes anything that opened. No traps.

### I-10 Resize and orientation
The field rebuilds when the screen switches between landscape and portrait, keeping the current digest. Camera shots recompute for the new aspect ratio.

## Sound and haptics

Off by default. Everything is synthesized with the Web Audio API, so there are no audio files to download.

| Sound | Made from | Plays when |
|---|---|---|
| Pin texture | Very short band-passed noise grains with a faint resonant ping; grain rate follows the field's total motion; panned by where the motion is | Pins move |
| Avalanche | A dense cloud of grains, higher for bits that rose and lower for bits that fell | A digest changes |
| Settle | A soft low thud | A large transition comes to rest |
| Confirm | One short tone | Email copied, experiment opened |
| Room | Filtered brown noise far below the other sounds | Always, while sound is on |

- No hover sounds. Nothing plays before the visitor turns sound on.
- A compressor and limiter on the master bus. The context suspends when the tab is hidden.
- **Haptics:** only where `navigator.vibrate` exists (Android browsers; iPhone Safari has no Vibration API). Off by default. A 6 ms tick for small events, `[8, 40, 8]` for a digest wave, 12 ms to confirm.

## Components

| Component | Notes |
|---|---|
| `SkipLink` | First focusable element; jumps to `main` |
| `SiteHeader` | Wordmark, section links, Sound toggle, Settings menu; compact menu on phones |
| `HeroDigest` | Name, role line, quick links, digest input, readout and counter, live region |
| `SectionTitle` | Display L with the synced fade |
| `ProjectSpread` | Name, one-liner, proof metrics, links, anchors for the relief labels |
| `ProofMetric` | Value, label and a source link. A metric without a source does not render. |
| `ProjectIndex` | Compact list of every other project |
| `CaseStudy` | The case-study page layout |
| `SkillMap` | Grouped list with evidence; drives the terrain |
| `LabEntry`, `LabBench` | Experiment list item and the full-viewport bench |
| `RecordList` | Open source, certifications, achievements |
| `ContactBlock` | Email with copy, links, résumé, location and time zone |
| `Toast` | Polite live region, `ui` spring |
| `SettingsMenu` | Motion, Visuals, Haptics |
| `ScenePoster` | The static render shown when WebGL is off or fails; decorative (`alt=""`) |
| `Colophon` | Fonts, stack, privacy statement, link to `/colophon` |

## Accessibility rules

- WCAG 2.2 AA as the floor. Text contrast is in the colour table; non-text indicators are at least 3:1.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, headings in order.
- The canvas is `aria-hidden="true"`. Everything it shows has a DOM equivalent: the digest readout, project stages as ordered lists, skills as a grouped list, the contribution calendar summarized in text.
- Every interactive element is reachable and operable by keyboard, with a visible focus indicator.
- Touch targets at least 44 × 44 px.
- Motion follows `prefers-reduced-motion` and the site's own setting; audio is off until turned on; nothing flashes more than three times a second.
- Lite mode and the no-WebGL path show identical content.
- Test with VoiceOver (macOS, iOS) and, where available, NVDA (Windows) in Phase 6.

## Assets

**Needed from Sanjay**
- Confirmation of featured projects, and of CI Doctor and FileGuard (see `CONTENT.md`).
- The résumé PDF to publish, with the phone number removed.
- Project screenshots or short screen recordings (some exist from the previous attempt; see `CONTENT.md`).
- Optional: a black-and-white portrait for the introduction, if he wants a human face on the site.
- Links to any real open-source contributions to other projects, and dates for the certifications that lack them.

**Generated by the build**
- The identity mark, favicons and Open Graph images (from `sha256("sanjay")`).
- Static scene posters for Lite mode and failures, rendered from the real scene by a Playwright script in Phase 5.
- All audio, synthesized at runtime.
- The studio lighting environment, generated at start-up.

**Not needed:** 3D models, HDRIs, stock photography, icon libraries, paid fonts. Blender was installed for the previous attempt and is optional here; the concept is fully procedural.
