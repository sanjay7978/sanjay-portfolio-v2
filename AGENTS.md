# AGENTS.md

Shared instructions for every coding agent on this project (OpenAI Codex, Claude Code, or anyone else). Claude-specific notes are in `CLAUDE.md`.

## The project

An immersive portfolio for R Sanjay, a B.Tech Computer Science and Engineering (Information Security) student at VIT Vellore who builds software, AI systems and security tools. The site is presented on one procedurally generated 3D object, a field of machined titanium pins that rise and fall under software control ("Bitfield"). Its signature interaction hashes whatever the visitor types (SHA-256, in the browser) and shows the avalanche effect in the pins. The thesis is "show the proof": every claim links to evidence.

## Read before you work

1. `docs/HANDOFF.md`: current status, what is in progress, the next steps, open questions. **Always first.**
2. The doc for your task:

| Doc | Holds |
|---|---|
| `docs/VISION.md` | Concept, thesis, sitemap, storyboard |
| `docs/DESIGN.md` | Tokens, typography, layout, materials and camera, motion system, interaction spec, sound, accessibility, assets |
| `docs/ARCHITECTURE.md` | Stack and pinned versions, repository layout, DOM–WebGL contract, field internals, quality tiers, budgets, testing, security |
| `docs/ROADMAP.md` | Phases, tasks, acceptance criteria |
| `docs/DECISIONS.md` | Decisions and assumptions (append-only) |
| `docs/CONTENT.md` | The only allowed source of facts about Sanjay |
| `docs/RESEARCH.md` | Reference-site analysis and the previous attempt's lessons |

## Rules that are never broken

1. **Never invent content.** Facts, metrics, dates, links and skills come only from `docs/CONTENT.md` entries marked Verified. If something is missing, hide the element and add a question to `HANDOFF.md`. Never use a placeholder in shipped UI.
2. **Every metric shows its source** (D-002). The content schema enforces it.
3. **Phase gates.** Do not start a phase until `HANDOFF.md` records Sanjay's approval of the previous one.
4. **The site works without WebGL.** Every piece of content and every essential action lives in the DOM.
5. **Respect the boundary.** Only `src/webgl/**` (and the dynamic mount in `src/app/layout.tsx`) imports `three`. DOM code talks to WebGL only through `src/state`.
6. **Ask Sanjay before:** installing system software, adding a dependency not listed in `docs/ARCHITECTURE.md`, changing a pinned version, or making anything public. Record approved additions in `docs/DECISIONS.md`.
7. **No AI attribution** in commits or pull requests: no `Co-Authored-By` lines for agents, no "generated with" footers (D-026).
8. **No secrets in the repository.** `.env*` stays ignored; server-only variables never use the `NEXT_PUBLIC_` prefix.
9. **Update the docs** at the end of every milestone (see "Keeping docs current").

## Commands

Run `nvm use` first: the project needs Node 24 (`.nvmrc`); the machine's default Node is 25.

```bash
npm run dev          # local development
npm run build        # production build
npm run lint         # ESLint, including the import-boundary rule
npm run typecheck    # tsc --noEmit
npm test             # Vitest unit tests
npm run test:e2e     # Playwright: end-to-end, accessibility, visual
```

Review screenshots: start the dev server on port 3100 (`npm run dev -- --port 3100`), then `node scripts/shots.mjs <phase>` writes them to `docs/shots/<phase>/`.

`next dev` maintains the Next.js block at the end of this file. Leave it in place.

## Code conventions

**TypeScript and React**
- `strict` TypeScript, no `any` without a comment explaining why.
- Server components by default; `'use client'` only where a component needs the browser.
- Components in `PascalCase.tsx`, hooks `useThing.ts`, other modules `camelCase.ts`.
- Named exports, except where Next.js requires a default export.
- Small, pure functions for anything testable (simulation, sources, crypto, layout math).

**Styling**
- CSS Modules with native nesting. No Tailwind, no CSS-in-JS.
- Use design tokens (`src/design/tokens.ts`, exposed as CSS variables) for every colour, size, space, duration and easing. No raw hex values or magic numbers in components.
- Follow `docs/DESIGN.md`: sentence case, no all-caps labels, mono only for machine data, no cards or pills, chamfered controls, left-aligned text.

**Motion**
- Durations, easings and springs come from `src/design/motion.ts`.
- GSAP for DOM timing (`useGSAP` for cleanup), Lenis for wheel smoothing, in-house springs for WebGL. Do not add another animation library.
- Every animation has a reduced-motion path (see `docs/DESIGN.md`).

**WebGL**
- Read the store with `store.getState()` inside the frame loop; never trigger React renders per frame.
- No allocations inside the frame loop: create scratch vectors and arrays once.
- Rendering is on demand: call `invalidate()` while something moves and let the loop sleep at rest.
- Never change material defines, light counts or instance colours at runtime; that forces shader recompiles. Everything compiles before the opening.
- Every GPU, audio or listener resource has an owner that disposes it.
- GLSL lives in `*.glsl.ts` modules (strings tagged `/* glsl */`), follows the naming rules in `docs/ARCHITECTURE.md`, and hooks three.js chunks only through `patchMaterial`.

**Accessibility, every component**
- Semantic element first, ARIA only when needed.
- Keyboard reachable, visible focus, logical order, Escape closes what opened.
- Text contrast at least 4.5:1 (3:1 for large text and non-text indicators).
- Touch targets at least 44 × 44 px.
- Works with reduced motion and with WebGL off.

## Testing

Every change ships with the tests that cover it:
- Pure logic (simulation, sources, crypto, tiers, content schemas): Vitest.
- Pages and flows: Playwright, including the recruiter path, keyboard-only use, reduced motion and Lite mode.
- Accessibility: axe on changed routes, with no serious or critical violations.
- Visual changes: screenshots at the four review viewports in `docs/ARCHITECTURE.md`.
- Performance claims: only from measurements taken in a normal browser window, recorded in `docs/HANDOFF.md` with device, browser, viewport, DPR and tier. Automated and MCP-driven browsers are not evidence for frame rates.

## Git

- Work on a branch, never on `main`: `<agent>/<phase>-<topic>`, for example `codex/p2-case-study-template` or `claude/p1-field-sim`.
- Small commits; imperative subject of at most 72 characters; body says why.
- One pull request per milestone. Sanjay merges.
- No force-push to `main`, no rewriting shared history, no AI attribution lines.

## Working alongside another agent

- **Claim before you start.** Add a row to "In progress" in `docs/HANDOFF.md` with your agent name, branch, task and the paths you will touch. One owner per path at a time.
- **Default ownership** after Phase 1: Claude owns `src/webgl/**`, `src/audio/**` and `src/haptics/**`; Codex owns `src/components/**`, `src/content/**` and `src/app/**`; `src/state/**`, `src/design/**` and `docs/**` are claimed per task (see `docs/ROADMAP.md`).
- **Changing the contract.** Changes to the store's shape or to shared tokens need a note in `HANDOFF.md` for the other agent.
- **Decisions** go into `docs/DECISIONS.md` as new entries; never edit an accepted one.
- **When blocked** on Sanjay, add the question to "Questions for Sanjay" in `HANDOFF.md` and continue with something else.
- **End every session** by updating `HANDOFF.md`: what you did, what is unfinished, what the next agent should do first.

## Keeping docs current

| When | Update |
|---|---|
| A milestone lands | `HANDOFF.md`, and the boxes in `ROADMAP.md` |
| A decision is made or reversed | `DECISIONS.md` (new entry) |
| A token, motion value or interaction changes | `DESIGN.md` first, then code |
| The structure, a dependency or a budget changes | `ARCHITECTURE.md` |
| Sanjay confirms or corrects a fact | `CONTENT.md`, then `src/content` |
| The concept or storyboard changes | `VISION.md` |

## Definition of done

- Meets the acceptance criteria in `docs/ROADMAP.md`.
- Lint, type-check, unit and end-to-end tests pass.
- Works with WebGL off, with reduced motion and by keyboard.
- No content without a verified source.
- Docs updated; `HANDOFF.md` tells the next agent where things stand.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
