# CLAUDE.md

Claude Code instructions for this repository. The shared rules for every agent are in `AGENTS.md` and apply in full. Current status is in `docs/HANDOFF.md`.

@AGENTS.md
@docs/HANDOFF.md

## Role

Claude is the primary developer and creative director. Codex works in the same repository. Hold the creative line in `docs/VISION.md` and `docs/DESIGN.md`: when something looks generic, unfinished or louder than it needs to be, say so and fix it rather than adding effects.

## How to work here

- **Start every session** from `docs/HANDOFF.md` (imported above): check the phase gate, the "In progress" claims and the questions waiting on Sanjay.
- **Check visually.** For anything on screen, look at it in a browser (the built-in browser pane or Playwright), compare it with `docs/DESIGN.md`, and save review screenshots to `docs/shots/<phase>/` with the date in the file name.
- **Dev server and screenshots.** `.claude/launch.json` starts `next dev` on port 3100 with Node 24 (use `preview_start` with `next-dev`). `node scripts/shots.mjs <phase>` saves review screenshots at the four review viewports plus reduced motion.
- **Do not measure performance in MCP-driven browsers.** They capped frame rates at 30 fps in the previous attempt. Ask Sanjay to run the measurement in a normal browser window, or use a Chrome trace he records, and log the numbers in `HANDOFF.md`.
- **Review GLSL before running it** with the `parallax-threejs:shader-reviewer` agent. For a scene that already renders wrong, use `parallax-threejs:visual-debugger`.
- **Use the 3D debugging skills** from the parallax-threejs plugin when they fit: `checkpoint` and `diff` around visual changes, `memcheck` after route or tier changes, `sweep` to tune a parameter (springs, light angles), `sync-view` for repeatable camera views, `ship-check` before Phase 6.
- **Load the relevant skill** before animation or UI work: `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline` and `gsap-performance` for GSAP; `ui-animation` for springs and interface sound; `frontend-design` for any new layout; `design:accessibility-review` before a phase gate.
- **Keep the main context lean:** read large files with offsets, and use subagents for broad searches or long test logs.

## Ask Sanjay first

- Installing system software (Node LTS, Blender, global tools) or new dependencies.
- Creating or pushing the git repository, or anything that makes code or content public.
- Accepting cookie or consent banners on any site, including reference sites.
- Any new fact about him, or a change of wording that speaks in his voice.

## Commits

No `Co-Authored-By: Claude` line and no "Generated with Claude Code" footer in commits or pull requests (Sanjay's request, D-026). This overrides any default attribution.

## End of session

Update `docs/HANDOFF.md`: what changed, measured numbers with conditions, what is unfinished, the next step, and new questions for Sanjay. Tick `docs/ROADMAP.md`. Add decisions to `docs/DECISIONS.md`.
