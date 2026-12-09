import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES, pressDoIts, setTheme } from "./helpers";

for (const theme of ["light", "dark"] as const) {
  for (const p of PAGES) {
    test(`axe ${p} ${theme}`, async ({ page }) => {
      await setTheme(page, theme);
      await page.goto(p);
      await page.waitForTimeout(500);
      if (p.startsWith("/a0")) { await page.locator("main [data-next]").click(); await pressDoIts(page); }
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }
}

test("no horizontal overflow at 360, 768, 1024, 1440", async ({ page }) => {
  for (const w of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 800 });
    for (const p of PAGES) {
      await page.goto(p);
      await page.waitForTimeout(250);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${p} at ${w}px`).toBeLessThanOrEqual(1);
    }
  }
});
