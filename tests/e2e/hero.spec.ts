import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Known SHA-256 digests (also checked in tests/unit/sha256.test.ts).
const SEED_HEX = "021fb044d1c216bc015a04fce9067ffb109253369c8c0a82ffe5941aa4ed7fa7"; // "sanjay"
const EMPTY_HEX = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"; // ""
const ABC_HEX = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"; // "abc"
const LABEL = "Change one character, or type anything";

/** The hash screen readers hear (a visually hidden copy of the readout). */
const spokenHex = (page: Page) => page.locator(".visually-hidden", { hasText: /^[0-9a-f]{64}$/ });
/** The glyphs currently shown by the split-flap readout. */
const shownGlyphs = async (page: Page) => (await page.locator("[data-glyph]").allTextContents()).join("");

async function ready(page: Page) {
  await page.goto("/");
  const input = page.getByLabel(LABEL);
  await expect(input).not.toHaveAttribute("readonly");
  return input;
}

test.describe("hero digest", () => {
  test("shows the seed digest before anyone types", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Sanjay" })).toBeVisible();
    await expect(page.getByText("122 of 256 bits are 1")).toBeVisible();
    await expect(spokenHex(page)).toHaveText(SEED_HEX);
  });

  test("one character flips 126 bits; Escape returns to a distinct resting state", async ({ page }) => {
    const input = await ready(page);
    await input.fill("sanjaY");
    await expect(page.getByText("One character changed 126 of 256 bits")).toBeVisible();
    await expect(page.getByText(/compare its hash with a trusted copy/)).toBeVisible();
    await input.press("Escape");
    await expect(input).toHaveValue("sanjay");
    await expect(page.getByText("122 of 256 bits are 1")).toBeVisible();
    await expect(spokenHex(page)).toHaveText(SEED_HEX);
    await expect.poll(() => shownGlyphs(page), { timeout: 3000 }).toBe(SEED_HEX);
  });

  test("an empty field shows the hash of the empty string, not the seed", async ({ page }) => {
    const input = await ready(page);
    await input.fill("");
    await expect(spokenHex(page)).toHaveText(EMPTY_HEX);
    await expect(page.getByText("That is the hash of an empty input.")).toBeVisible();
  });

  test("rapid edits settle on the last input everywhere", async ({ page }) => {
    const input = await ready(page);
    await input.fill("a");
    await input.fill("ab");
    await input.fill("abc");
    await expect(spokenHex(page)).toHaveText(ABC_HEX);
    await expect.poll(() => shownGlyphs(page), { timeout: 3000 }).toBe(ABC_HEX);
    await expect(page.getByText(/^One character changed \d+ of 256 bits$/)).toBeVisible();
  });

  test("the input does not move on the first edit", async ({ page }) => {
    const input = await ready(page);
    const before = await input.boundingBox();
    await input.fill("sanjaY");
    await expect(page.getByText(/compare its hash/)).toBeVisible();
    const after = await input.boundingBox();
    expect(Math.abs((after?.y ?? 0) - (before?.y ?? 0))).toBeLessThan(1);
  });
});

test.describe("narrow screens", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test("the page never scrolls sideways and all 64 characters stay visible", async ({ page }) => {
    const input = await ready(page);
    for (const value of ["sanjay", "sanjaY"]) {
      await input.fill(value);
      await page.waitForTimeout(1300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const boxes = await page.locator("[data-glyph]").evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().right),
      );
      expect(boxes).toHaveLength(64);
      expect(Math.max(...boxes)).toBeLessThanOrEqual(320);
    }
  });
});

test.describe("accessibility", () => {
  test("the skip link is the first focusable element", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });

  test("header links are at least 44 by 44 px", async ({ page }) => {
    await page.goto("/");
    const boxes = await page.locator("header a").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { name: el.textContent, width: r.width, height: r.height };
      }),
    );
    for (const box of boxes) {
      expect(box.width, box.name ?? "").toBeGreaterThanOrEqual(44);
      expect(box.height, box.name ?? "").toBeGreaterThanOrEqual(44);
    }
  });

  test("has no serious or critical violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
