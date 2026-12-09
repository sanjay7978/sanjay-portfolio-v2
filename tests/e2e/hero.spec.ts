import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// sha256("sanjay"), read by screen readers from a visually hidden copy of the readout.
const SEED_HEX = "021fb044d1c216bc015a04fce9067ffb109253369c8c0a82ffe5941aa4ed7fa7";

test.describe("hero", () => {
  test("shows the seed digest before anyone types", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Sanjay" })).toBeVisible();
    await expect(page.getByText("122 of 256 bits set")).toBeVisible();
    await expect(page.locator(".visually-hidden", { hasText: SEED_HEX })).toBeAttached();
  });

  test("changing one character flips 126 of 256 bits, and Escape restores the seed", async ({ page }) => {
    await page.goto("/");
    const input = page.getByLabel("Type anything to hash it");
    await expect(input).toHaveValue("sanjay");
    await expect(input).not.toHaveAttribute("readonly");
    await input.fill("sanjaY");
    await expect(page.getByText("126 of 256 bits changed")).toBeVisible();
    await expect(page.getByText(/about half of the bits flip/)).toBeVisible();
    await input.press("Escape");
    await expect(input).toHaveValue("sanjay");
    await expect(page.locator(".visually-hidden", { hasText: SEED_HEX })).toBeAttached();
  });

  test("the skip link is the first focusable element", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });

  test("has no serious or critical accessibility violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
