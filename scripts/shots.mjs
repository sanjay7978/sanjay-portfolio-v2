// Review screenshots for a phase (CLAUDE.md, "Check visually").
// Usage: node scripts/shots.mjs [phase]   (needs `npm run dev -- --port 3100` running)
// Writes docs/shots/<phase>/<date>-<viewport>-<state>.png
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const phase = process.argv[2] ?? "phase1";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const outDir = `docs/shots/${phase}`;
const date = new Date().toISOString().slice(0, 10);

// Review viewports from docs/ARCHITECTURE.md, "Testing".
const viewports = [
  ["desktop", 1440, 900],
  ["laptop", 1280, 800],
  ["tablet", 768, 1024],
  ["phone", 390, 844],
  ["narrow", 320, 700],
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });

async function capture(name, width, height, { reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const file = (state) => `${outDir}/${date}-${name}-${state}.png`;
  await page.screenshot({ path: file("seed") });

  const input = page.locator("#digest-input");
  await page.waitForFunction(() => !document.querySelector("#digest-input")?.hasAttribute("readonly"));
  await input.fill("sanjaY");
  await page.waitForTimeout(350);
  await page.screenshot({ path: file("wave") });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: file("changed") });
  await context.close();
  console.log(`saved ${name}`);
}

for (const [name, width, height] of viewports) await capture(name, width, height);
await capture("desktop-reduced-motion", 1440, 900, { reducedMotion: "reduce" });
await browser.close();
