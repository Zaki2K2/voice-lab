import { test } from "@playwright/test";
import { PAGES, pressDoIts, setTheme } from "./helpers";

const SIZES = { desktop: { width: 1440, height: 900 }, tablet: { width: 768, height: 1024 }, mobile: { width: 390, height: 844 } };

for (const [size, vp] of Object.entries(SIZES)) {
  for (const theme of ["light", "dark"] as const) {
    test.describe(`${size} ${theme}`, () => {
      test.use({ viewport: vp });
      for (const p of PAGES) {
        test(p, async ({ page }) => {
          await setTheme(page, theme);
          await page.goto(p);
          await page.waitForTimeout(600);
          if (p.startsWith("/a0")) { await page.locator("main [data-next]").click(); await page.waitForTimeout(300); await pressDoIts(page); }
          await page.screenshot({ path: `docs/screenshots/${p === "/" ? "home" : p.slice(1)}-${size}-${theme}.png`, fullPage: false });
        });
      }
    });
  }
}
