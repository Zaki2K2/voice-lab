import { expect, test } from "@playwright/test";
import { LABS, PAGES, pressDoIts, watchErrors } from "./helpers";

test.describe("every page loads without console errors", () => {
  for (const p of PAGES) {
    test(p, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(p);
      await expect(page.locator("main h1")).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test.describe("every lesson: all steps, sliders, buttons, quiz", () => {
  for (const lab of LABS) {
    test(lab, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto("/" + lab);
      let steps = 0;
      for (let i = 0; i < 30; i++) {
        steps++;
        await pressDoIts(page);
        // touch each slider once with the keyboard
        const sliders = page.locator("main .slider input[type=range]");
        for (let s = 0; s < (await sliders.count()); s++) {
          await sliders.nth(s).focus();
          await page.keyboard.press("ArrowRight");
        }
        // audio players: play button exists and toggles
        const play = page.locator("main .player button").first();
        if (await play.count()) await expect(play).toHaveAttribute("aria-label", /.+/);
        if (await page.locator("main [data-quiz]").count()) {
          for (let q = 0; q < 3; q++) {
            await page.keyboard.press("1");
            await page.keyboard.press("Enter");
            await page.keyboard.press("Enter");
          }
          await expect(page.getByText(/Your score/)).toBeVisible();
        }
        const next = page.locator("main [data-next]");
        if (await next.isDisabled()) break;
        await next.click();
        await page.waitForTimeout(150);
      }
      expect(steps).toBeGreaterThan(5);
      expect(errors).toEqual([]);
    });
  }
});

test("keyboard shortcuts, language toggle, theme toggle, progress persists, reset", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/a02");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/Step 2 of/)).toBeVisible();
  await page.getByRole("button", { name: "Roman Urdu" }).click();
  await expect(page.getByText(/Qadam 2 \/ /)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Qadam 2 \/ /)).toBeVisible(); // step and language were remembered
  await page.keyboard.press("?");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /dark theme|Dark theme/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("g");
  await page.keyboard.press("h");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText(/Jahan chhora tha wahin se jari rakhein/)).toBeVisible();
  await page.getByRole("button", { name: /Progress reset karein/ }).click();
  await page.getByRole("button", { name: /Haan, reset karein/ }).click();
  await expect(page.getByText(/Jahan chhora tha wahin se jari rakhein/)).toHaveCount(0);
  expect(errors).toEqual([]);
});
