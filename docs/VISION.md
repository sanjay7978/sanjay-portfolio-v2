# Vision

Status: Phase 0 proposal, written 2026-12-09. Nothing here is approved until Sanjay says so (see `DECISIONS.md`, D-001).

## In one sentence

Sanjay's portfolio is presented on a single physical object, a field of machined titanium pins that rise and fall under software control, which shows his name as a cryptographic hash, his projects as systems in relief, his skills as terrain backed by evidence, and his experiments running live.

## The brief, restated

- **Who:** R Sanjay, B.Tech Computer Science and Engineering (Information Security), VIT Vellore, 2024 to 2028. He builds software, AI systems and security and systems tools, and publishes on GitHub. Facts live in `CONTENT.md`.
- **Audience, in priority order**
  1. Recruiters and engineering managers hiring AI engineers, starting with internships (D-028). They need who he is, what he builds, proof, the résumé and a way to reach him, in under 30 seconds.
  2. Engineers who read case studies and code. They need depth and honesty.
  3. The creative-development community and award juries. They need originality and craft.
- **The site's job:** make Sanjay memorable enough to be remembered and credible enough to be called.
- **Hard constraints:** verified content only, all essential content usable without WebGL, accessible, fast, and a mobile experience designed on its own terms.

## The thread in Sanjay's work

Reading his project READMEs and the approved content inventory shows one pattern across nearly everything he has built: **something deterministic checks the work before anyone has to trust it.**

| Project | What checks what |
|---|---|
| Kelvin | The compiler checks an LLM's draft for compilation and meaning: 96.7% of English rules behave correctly against 90.0% for the unchecked LLM. |
| Credit Risk Engine | Every decision is written to an audit ledger with the model and policy that made it; calibration is measured on an untouched test split. |
| UDP AI Transfer | Every transferred file is SHA-256 verified; the learned timeout sits behind a safety policy that falls back to the RFC formula. |
| Kernel Log Analyzer | Every evidence line the model quotes is looked up in the log; commands that could change the system are flagged; nothing leaves the machine. |
| DevPulse | The score is deterministic and rule-based, with evidence for every point and no LLM in the number. |
| CI Doctor | Reproduces a failing check in Docker and reruns the tests before suggesting a fix; rejects patches that delete or skip tests. |
| FileGuard | Records what happens to watched files and rebuilds each file's history: a black box recorder. |

This becomes the site's thesis: **show the proof.** It works on three levels:

1. The signature interaction is built on a proof primitive, a hash.
2. Every visual in the 3D scene encodes real data, never decoration.
3. Every claim on the site carries its source: a test suite, an evaluation, a repository, a live demo. The "never invent anything" rule stops being a constraint and becomes the design.

The wording of any line that speaks for Sanjay ("I build systems that check their own work") is a draft until he approves it.

## Three concepts

### A. Alloy: an evolving machined sculpture

The direction suggested in the brief, developed properly.

- **Premise:** one titanium artefact, generated procedurally, changes form as the visitor scrolls: a raw cast ingot (origin), a machined part (engineering), a lattice cut through it (security, after lattice-based cryptography), a grown structure (intelligence), and finally an assembled object (contact).
- **Look:** product photography. A dark studio, long softbox reflections on bead-blasted and polished titanium, a single hard key light.
- **Signature interaction:** "Machine it". Dragging across the artefact mills a groove along the pointer's path in real time, and the artefact keeps the visitor's cuts for the session.
- **Built with:** a raymarched signed-distance field in a full-screen shader (exact morphing with smooth booleans, soft shadows, ambient occlusion and reflections of a procedural studio), rendered at half resolution and upscaled.
- **Strengths:** monumental and beautiful in the hero; one unmistakable focal point.
- **Risks:** the metaphor ("a sculpture that transforms") says nothing specific about Sanjay's work. The artefact cannot display information, so after the hero the 3D becomes decoration and each content section needs its own visuals. Raymarching cost grows with pixel count, which hurts integrated GPUs and phones. Morphing chrome forms are a worn Awwwards trope. It is also very close to the machined core Sanjay already built in the previous attempt.

### B. Bitfield: a shape display that computes (recommended)

- **Premise:** the whole site is presented on one object: a dense grid of machined titanium pins that rise and fall under software control, like a pin-art toy driven by a computer. Its lineage is real: the Alexeieff–Parker pinscreen used for animation in 1933, and MIT Tangible Media's inFORM shape display (2013). It displays information as matter.
- **Look:** a precision instrument in a dark studio. Raking light runs across thousands of chamfered pin tops; long shadows reveal relief; the camera behaves like a macro lens with shallow depth of field. Colour appears only where energy passes: a pin that has just changed state shows the heat tint of anodized titanium for a moment, then cools.
- **Signature interaction:** "Digest". Type anything; the browser computes its SHA-256 hash; the 256 bits raise or lower 256 positions on a sunflower spiral; changing a single character sends a wave through the field that flips about half of them. The avalanche effect, the property that lets a hash prove nothing has changed, made physical.
- **How it unfolds:** the same object becomes each section's medium: the hash of his name in the hero, a calm surface for his introduction, each project's architecture in relief, a terrain of skills whose heights are counted from his projects, a screen for live experiments, his real GitHub contribution year, and finally the whole object seen at once, like a sculpture on a plinth.
- **Built with:** one instanced draw call for all pins, a spring simulation per pin on the CPU, heights uploaded as a small texture each frame, heightfield ambient occlusion and shadows in the pin shader, and a procedural studio environment. Cost scales with pin count, so quality tiers are simple.
- **Strengths:** specific to Sanjay and his field; every visual carries real data; works across all seven sections; procedural, so no 3D artist or downloaded models; scales from phones to desktops.
- **Risks:** "a grid of cubes that reacts to the mouse" is a known creative-coding demo, so material realism, a cinematic camera, typography and meaning have to lift it far above that. One object across seven sections can become monotonous: camera shots, field modes, light and the DOM layout must change from section to section. Low-resolution relief cannot carry body text, so all words stay in the DOM.

### C. Signal: decoding light from noise

- **Premise:** a dark optical bench. A volumetric field of fine noise, like a long exposure of radio static, hides the content. The visitor decodes it: a refractive glass lens follows the pointer and resolves the noise beneath it into clean structure, and scrolling sweeps a decoding front that resolves each project from noise into form.
- **Look:** cinematic and photographic: volumetric beams, refraction, dispersion as the only colour.
- **Signature interaction:** "The lens". Two layers, ciphertext and plaintext, revealed through a refracting, dispersing lens.
- **Built with:** half-resolution volumetric raymarching, two-layer composition, screen-space refraction.
- **Strengths:** the most film-like of the three; the lens is understood instantly.
- **Risks:** cursor-reveal masks are common in the genre (minhpham.design's hero is one); noise and static lean toward the glitch and cyberpunk looks the brief rules out; volumetrics are expensive on phones; touch has no hover, so the lens must be dragged; text inside noise hurts legibility; long dark passages invite the black frames Sanjay dislikes.

### Considered and set aside

- **Ledger,** a hash-chained stack of slabs where tampering with one breaks the rest. Strong idea, narrow range. Kept as a Lab experiment.
- **Rotor,** concentric engraved rings like a cipher machine. Tactile, but a literal "security equals lock" metaphor.
- **Obsidian,** a volcanic-glass monolith fractured by clicks. Beautiful, weakly tied to his work.
- **Terrain flyover** and **neural-network node graphs:** the most common tech visuals there are.

## Evaluation

Scores are judgement calls from 1 (weak) to 5 (strong). For performance and build risk, 5 means safest.

| Criterion (weight) | Alloy | Bitfield | Signal |
|---|---|---|---|
| Originality (3) | 2 | 4 | 3 |
| Fit with Sanjay's actual work (3) | 2 | 5 | 3 |
| Signature interaction (3) | 3 | 5 | 3 |
| Range across seven sections (2) | 2 | 5 | 3 |
| Recruiter usability (2) | 4 | 4 | 3 |
| Mobile quality (2) | 3 | 4 | 2 |
| Performance risk (2) | 2 | 4 | 2 |
| Build risk without a 3D artist (2) | 3 | 4 | 2 |
| **Weighted total (of 95)** | **49** | **84** | **51** |

## Recommendation: Bitfield

1. **It is about him.** The concept comes from the pattern in his own READMEs, not from a mood board.
2. **The 3D carries information everywhere.** The field is a display, so it stays meaningful in every section instead of becoming wallpaper after the hero.
3. **The signature interaction is real.** A real hash, computed in the visitor's browser, demonstrating a real property. It teaches something in five seconds and invites play.
4. **It is buildable to a high standard by two coding agents.** Procedural geometry, one draw call, a testable simulation, no downloaded models.
5. **It degrades gracefully.** Fewer pins, then a static relief, then a poster image, then pure HTML, with no change to the content.

**What Bitfield borrows from the others**
- From Alloy: machined titanium, product-photography lighting, and the closing reveal of the whole object as a sculpture.
- From Signal: depth of field and bokeh that come from real specular highlights, and the idea that clarity is earned: the field resolves information out of flatness.

## What makes it unique

1. A portfolio presented on one computing object, not a scene full of props.
2. The signature interaction is a cryptographic property made physical, computed privately in the visitor's browser.
3. Every visual is data: his name's hash, his projects' architectures, skills weighted by evidence, his real contribution history.
4. An editorial rule, "show the proof": every number on the site links to where it came from.
5. The identity is generated by the concept: the logo is the spiral pattern of `sha256("sanjay")`.
6. The engineering shows in the details a security engineer would check: a strict Content Security Policy, no cookies, no trackers, a `security.txt`, and a complete site without JavaScript-heavy graphics.

## The signature interaction: Digest

The full interaction spec is in `DESIGN.md` (Interaction design, I-2). The idea:

- The hero shows `sha256("sanjay")`: `021fb044d1c216bc015a04fce9067ffb109253369c8c0a82ffe5941aa4ed7fa7`, 122 of its 256 bits set (computed 2026-12-09). The pins show those bits as raised or lowered positions on a sunflower (phyllotaxis) spiral. It is Sanjay's signature, literally.
- A single text field invites the visitor to type anything. Each keystroke is hashed in the browser with the Web Crypto API. Nothing is sent anywhere, and the page says so.
- Each change sends a wave out from the centre of the spiral. About half of the 256 positions flip (changing `sanjay` to `sanjaY` flips 126), and the flipped pins carry a brief heat tint. The hex digest below updates like a split-flap board: only the characters that changed turn over. A counter reads "126 of 256 bits changed."
- One plain sentence explains what just happened: change one character and about half the bits flip, which is why a hash can prove a file has not changed.
- Escape, or clearing the field, returns to `sanjay`.

Why it works: it is understood without instructions, it differs for every visitor and every keystroke, it is true, and it is the thesis of the whole site in one gesture.

## Experience architecture

### Sitemap

```
/                      Home: the journey, every section addressable
  #top                 Hero: name, role, digest
  #about               Introduction and principles
  #work                Selected work, then the full project index
  #skills              Skills, weighted by evidence
  #lab                 Experiments
  #record              Open source, certifications, achievements
  #contact             Contact
/work/[slug]           Case study per project
/lab/[slug]            Deep link to one experiment
/resume                Résumé as HTML (printable), with the PDF at /resume.pdf
/colophon              How the site is built, with measured numbers (Phase 6)
/.well-known/security.txt
/sitemap.xml  /robots.txt  per-route Open Graph images
404                    "No page at this address", with the hash of the path
```

### Paths through the site

- **The full journey** (about 3 to 4 minutes): hero, introduction, selected work, a case study, skills, lab, record, contact.
- **The recruiter path** (under 30 seconds): the header and the hero both expose Work, Résumé and Email from the first frame. The résumé opens as HTML or downloads as PDF. Every case study is its own page and stands alone. Nothing waits for an animation.
- **The engineer path:** case studies with problem, approach, hardest problem, results with sources, and what he would do differently; links to code; the Lab; the colophon.
- **Phone:** the same sections in the same order, composed for portrait (see the storyboard's mobile notes). The field turns portrait, the digest input sits within thumb reach, and touch never fights scrolling.
- **No WebGL, Lite mode or Save-Data:** identical content and layout; the field is replaced by static renders of the same reliefs; the digest still computes and shows its hex and counter, so the interaction keeps its meaning without 3D.

### Rules for the journey

- The DOM is complete and interactive at first paint. The opening plays over usable content and never gates it.
- No stretch of scroll without content on screen. No scroll locking or pinning; the canvas is fixed behind the page, so the scene changes while the page scrolls normally.
- Every section works when reached directly by its anchor, by the keyboard or from a search result.

## Storyboard

Camera shots, lenses and light values are defined in `DESIGN.md` (Materials, light and camera). The same shot names appear in code (`src/webgl/camera/shots.ts`, planned).

### Scene 0: Opening (time-based, plays once per session)

- **Purpose:** in about two seconds, turn information into matter.
- **On screen:** the HTML is already painted and usable: wordmark, navigation, name, role line, the three quick links.
- **Field and camera:** when the 3D code and its compiled shaders are ready (measured, never padded), one pin at the centre rises and catches the key light: the first bit. A wavefront spreads from it and the field rises into the relief of `sha256("sanjay")`. The camera starts in **Plan** (top-down, the field reads like a bitmap) and tilts down to **Raking** as the wave travels, so a flat image becomes an object.
- **Light:** the key light's angle sweeps across the pin chamfers during the tilt, so highlights travel.
- **Motion:** about 2.4 s in total. Any input (scroll, key, pointer, touch) completes it instantly.
- **Sync:** each hex character of the digest flips at the moment the wave reaches the four bits it encodes. The opening itself does not replay the readout: it is on screen from first paint (D-043).
- **Sound:** silent unless sound was enabled in an earlier visit.
- **If the 3D is not ready within 2.5 s of first paint,** skip the opening and fade the finished field in when it is ready.
- **Reduced motion:** the final frame, no wave, no camera move.

### Scene 1: Hero, "Digest" (`#top`)

- **On screen:** the wordmark; navigation; the name set very large; a one-line lead in his approved words ("I'm learning AI/ML to become an AI engineer, and I learn it by building systems that measure themselves."); quick links to Work, Résumé and Email; the digest input with its hex readout and counter.
- **Field:** the phyllotaxis relief of the current digest.
- **Camera:** **Raking**, with a slow drift that follows the pointer by a few degrees, damped.
- **Interaction:** the pointer is an actuator that presses pins down within a soft radius, with weight; pressing presses deeper. Typing runs the digest. See `DESIGN.md`, I-1 and I-2.
- **Mobile:** name at the top, field filling the middle, input docked near the bottom within thumb reach.
- **Reduced motion:** typing still changes the relief (it is information), but pins move to their new heights in one short step instead of a wave.

### Scene 2: Introduction and principles (`#about`)

- **On screen:** a short introduction drawn from verified facts, and three principles, each linking to the projects that show it. Drafts for Sanjay to rewrite:
  1. *Check the work.* AI output in my projects passes through something that can say no: a compiler, a test run, an audit record. (Kelvin, CI Doctor, Credit Risk Engine)
  2. *Measure honestly.* Calibrated probabilities, held-out test sets, and results that did not work, reported. (Credit Risk Engine, Smart Router, UDP AI Transfer)
  3. *Keep data where it belongs.* On-device models and tools that never ask for more access than they need. (Kernel Log Analyzer, CDC Mail Tracker, F.R.I.D.A.Y.)
- **Field:** the relief relaxes into a nearly flat plane with one long, slow swell that moves with the scroll position.
- **Camera:** **Horizon**: low and close, the field a landscape across the lower third, far pins dissolving into bokeh made from their own specular highlights.
- **Purpose:** the quietest section, so the work that follows lands harder.

### Scene 3: Selected work (`#work`)

- **On screen:** one spread per featured project: name, one-liner, two or three results with their sources, "Read the case study", and code or live links. After the featured projects, a compact index of every other project.
- **Field:** each project's system in relief, generated from data in its content entry: stages are raised plateaus, data flow is a ridge between them (Kelvin: one sentence splitting into four code generators; Credit Risk Engine: score, calibrate, explain, decide, record). Reliefs travel across the field in step with the scroll, like a ticker made of matter, so the field and the page feel locked together. Short labels on the plateaus are real DOM text anchored to 3D positions.
- **Camera:** **Dolly**, trucking slowly sideways as reliefs pass.
- **Interaction, "Dive":** opening a case study sinks the project's central plateau into a well; the camera descends into it; the page changes; the camera rises out above the same relief on the case-study page. Back reverses it. This answers Sanjay's earlier wish to move inside a project.
- **Mobile:** stacked spreads; diagrams laid out vertically for portrait.
- **Reduced motion:** each relief switches at its section boundary with a short crossfade; the Dive is replaced by a quick fade.

### Scene 4: Skills (`#skills`)

- **On screen:** skills grouped by domain, each listing the projects that use it. No bars, no percentages, no self-ratings.
- **Field:** a terrain: each domain is a massif, each skill a peak, and **peak height equals the number of projects on this site that use the skill**, counted from the content data and stated in a caption.
- **Camera:** **Contour**, higher and orbiting a few degrees with the scroll to show the topography.
- **Interaction:** hovering or focusing a skill raises its peak slightly, warms it with the heat tint, and highlights the projects that use it.
- **Accessibility:** the grouped list is the content; the terrain illustrates it.

### Scene 5: Lab (`#lab`)

- **On screen:** a short list of experiments, each with what it demonstrates and how to use it.
- **Field:** a live preview of the focused experiment.
- **Camera:** **Bench**: near top-down, the field becomes a flat instrument screen.
- **Interaction:** "Open" expands an experiment to the full viewport with its controls; Escape closes it; `/lab/[slug]` links straight to it.
- **Planned experiments (Phase 4):** the avalanche bench (two inputs side by side, bit-level diff, SHA-256 against a deliberately weak checksum); a tamper-evident log (edit an entry and watch verification fail down the chain, echoing the Credit Risk Engine's audit ledger); Kelvin's lexer (a rule typed in plain text runs through a hand-written DFA, states lighting up in the field); a digit field (draw a digit on the pins and a small neural network classifies it in the browser, its activations shown as relief).
- **Reduced motion:** experiments start paused, with a play control.

### Scene 6: Record (`#record`)

- **On screen:** open-source work (public repositories, and contributions to other projects only when there are real links), certifications with issuers and dates, and achievements that can be backed up.
- **Field:** Sanjay's real GitHub contribution calendar for the last year in relief, fetched at build time and refreshed daily, with a caption stating its source and date. If the data cannot be fetched, the field rests flat and the lists carry the section. Nothing is ever estimated.
- **Camera:** **Ledger**, tracking along the year as the page scrolls.

### Scene 7: Contact (`#contact`)

- **On screen:** a plain closing line, the email address with a copy button, GitHub, LinkedIn, the résumé, location and time zone, and a short colophon: no cookies, no trackers, a link to how the site is built.
- **Field and camera:** **Monolith**. The camera pulls back and rises to show the whole field for the first time: a machined slab on a dark plinth, its name embossed in relief. The opening showed his hash; the closing shows his name. Then the relief settles flat and a single pin stays raised at the centre: the first bit, waiting.
- **Interaction:** copying the email sends a small digest wave through the field and shows "Email copied".

### Case study page (`/work/[slug]`)

- **On screen:** back to all work; name; one-liner; role and team credit; timeline; stack; links; then Problem, Approach, Hardest problem, Results (each with its source), What I'd do differently, media, and the next project.
- **Field:** the project's relief at the top. As the reader moves through Approach, the matching plateau warms, so the text and the system stay connected.

### Not found

- "No page at this address." The field shows the hash of the requested path. One link home.

## What we will not do

- No particles, space scenes, black holes or galaxies (the previous attempt's world).
- No scrambled text, HUD chrome, custom cursor or cursor-reveal mask.
- No skill bars, percentages or count-up numbers.
- No loading screen that holds content back and no "enter" gate.
- No scroll-jacking, no pinned empty stretches, no black frames.
- No stock photography, device mockups or AI-generated imagery.
- No invented facts, metrics, testimonials or statistics.

## Open questions

Tracked in `HANDOFF.md`, "Questions for Sanjay".
