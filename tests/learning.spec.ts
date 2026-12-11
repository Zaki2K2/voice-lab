import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setTheme, watchErrors } from "./helpers";

const PAGES = ["/lessons", "/lessons/A05", "/lessons/A07", "/numbers", "/formulas", "/review", "/stage-check/A"];
const name = (p: string) => p.replace(/^\//, "").replace(/\//g, "-");

test("course map lists stages, A05 has its duration, filters work", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/lessons");
  await expect(page.getByRole("heading", { name: "Course map" })).toBeVisible();
  await expect(page.getByText("A05").first()).toBeVisible();
  await expect(page.getByText("5:19")).toBeVisible();
  await page.getByRole("button", { name: "Main lessons only" }).click();
  await expect(page.getByText("Intro to Voice AI and Voice Agents")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("A05: full reference lesson, notes gate 'understood', meter, review, questions, search", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/lessons/A05");
  await expect(page.getByText("Measure the loudness of a clip and spot clipping numerically.")).toBeVisible();
  await expect(page.getByText("−35 to −19 dBFS").first()).toBeVisible();
  await expect(page.getByText("Levels on real calls")).toBeVisible();
  // understood is blocked until a note exists
  const understood = page.getByRole("checkbox", { name: /Understood/ });
  await expect(understood).toBeDisabled();
  await page.locator("#n-0").fill("my first note");
  await expect(understood).toBeEnabled();
  await understood.check();
  await expect(understood).toBeChecked();
  // meter
  await expect(page.locator("main .slider input[type=range]")).toBeVisible();
  // review card
  await page.getByRole("button", { name: "Add to review" }).first().click();
  await expect(page.getByRole("link", { name: /Review: 1 due today/ })).toBeVisible();
  // question log
  await page.locator("#newq").fill("What is full scale?");
  await page.getByRole("button", { name: "Save question" }).click();
  await expect(page.getByText("What is full scale?")).toBeVisible();
  // empty self-check is friendly
  await expect(page.getByText("Write 2–3 questions for this lesson")).toBeVisible();
  // search finds my note
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox", { name: "Search" }).fill("first note");
  await expect(page.getByRole("link", { name: /A05 0:00 Levels on real calls/ })).toBeVisible();
  await page.keyboard.press("Escape");
  // persists
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.locator("#n-0")).toHaveValue("my first note");
  expect(errors).toEqual([]);
});

test("empty lesson A07 shows friendly empty states", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/lessons/A07");
  await expect(page.locator("main").getByText("RTP: audio as packets").first()).toBeVisible();
  await expect(page.getByText("Not written yet:").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in course" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("cheat sheets and formula sheet render A05 content", async ({ page }) => {
  await page.goto("/numbers");
  await expect(page.getByText("≈ −66 dBFS")).toBeVisible();
  await page.getByRole("searchbox").fill("quiet room");
  await expect(page.getByText("quiet room")).toBeVisible();
  await page.goto("/formulas");
  await expect(page.locator(".katex").first()).toBeVisible();
});

test("review: add, grade, schedule", async ({ page }) => {
  await page.goto("/review");
  await page.getByRole("button", { name: "Sample", exact: true }).click();
  await page.getByRole("button", { name: "Show answer" }).click();
  await page.getByRole("button", { name: /^Good/ }).click();
  await expect(page.getByText("Nothing due today")).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  for (const [size, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
    test.describe(`${size} ${theme}`, () => {
      test.use({ viewport: vp });
      for (const p of PAGES) {
        test(`screenshot + axe ${p}`, async ({ page }) => {
          await setTheme(page, theme);
          await page.goto(p);
          await page.waitForTimeout(700);
          await page.screenshot({ path: `docs/screenshots/learning/${name(p)}-${size}-${theme}.png`, fullPage: size === "desktop" && p === "/lessons/A05" });
          const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
          const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
          expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(over).toBeLessThanOrEqual(1);
        });
      }
    });
  }
}
