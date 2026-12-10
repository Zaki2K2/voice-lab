import { expect, test } from "@playwright/test";
import { LABS, settle, setTheme } from "./helpers";

const WIDTHS = [1920, 1440, 1280, 1024, 768, 390];
const H = (w: number) => (w >= 1280 ? 1000 : w >= 768 ? 1000 : 844);

for (const theme of ["light", "dark"] as const) {
  for (const w of WIDTHS) {
    test.describe(`layout ${w} ${theme}`, () => {
      test.use({ viewport: { width: w, height: H(w) } });
      for (const lab of LABS) {
        test(lab, async ({ page }) => {
          await setTheme(page, theme);
          await page.goto("/" + lab);
          await page.waitForTimeout(600);
          await page.screenshot({ path: `docs/screenshots/layout-fix/${lab}-${w}-${theme}-step1.png` });
          await settle(page);
          await page.waitForTimeout(400);
          await page.screenshot({ path: `docs/screenshots/layout-fix/${lab}-${w}-${theme}-doit.png` });
          // no sideways scroll, footer fully visible and inside the viewport
          const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(over).toBeLessThanOrEqual(1);
          const box = await page.locator(".footer").boundingBox();
          expect(box!.y + box!.height).toBeLessThanOrEqual(H(w) + 1);
          const back = await page.locator(".footer").getByRole("button", { name: /Back|Peechay/ }).boundingBox();
          expect(back!.x).toBeGreaterThanOrEqual(0);
        });
      }
    });
  }
}
