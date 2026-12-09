// Still contact sheet for judging the field's material before any camera motion
// (docs/REVIEW_PHASE_1.3.md, WebGL item 1). Same seed digest, heat at zero, no post-processing:
// Plan and Raking shots, desktop and portrait, in colour and greyscale.
// Usage: node scripts/stills.mjs [folder]   (needs the dev server on port 3100)
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const folder = process.argv[2] ?? "phase1-stills";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const outDir = `docs/shots/${folder}`;
const date = new Date().toISOString().slice(0, 10);

const viewports = [
  ["desktop", 1440, 900],
  ["portrait", 390, 844],
];
const shots = ["plan", "raking"];

await mkdir(outDir, { recursive: true });
// Ask Chromium for the real GPU (Metal through ANGLE on macOS) instead of software rendering.
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

for (const [name, width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  for (const shot of shots) {
    await page.goto(`${base}/?tier=3&shot=${shot}&freeze`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const status = await page
      .waitForFunction(
        () => {
          const status = document.querySelector("[data-webgl]")?.getAttribute("data-webgl");
          return status && status !== "pending" ? status : null;
        },
        null,
        { timeout: 15000 },
      )
      .then((handle) => handle.jsonValue())
      .catch(() => "unknown");
    await page.waitForTimeout(1200);
    const file = (variant) => `${outDir}/${date}-${name}-${shot}-${variant}.png`;
    await page.screenshot({ path: file("colour") });
    await page.evaluate(() => (document.documentElement.style.filter = "grayscale(1)"));
    await page.screenshot({ path: file("grey") });
    await page.evaluate(() => (document.documentElement.style.filter = ""));
    console.log(`saved ${name} ${shot} (webgl: ${status})`);
  }
  await context.close();
}
await browser.close();
