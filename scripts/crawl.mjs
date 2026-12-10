// Walks every page and every lesson step, in both languages, and records the visible text (one array of lines per step).
// Usage: node scripts/crawl.mjs <out.json>   (needs `next start -p 3100` running)
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const BASE = "http://localhost:3100";
const LABS = ["a01", "a02", "a03", "a04", "a05", "a06"];
const norm = (s) => s.replace(/\s+/g, " ").trim();

const browser = await chromium.launch({ channel: "chrome", headless: true });
const out = {};
for (const lang of ["en", "ur"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript((l) => { try { localStorage.setItem("voice-lab-lang", l); } catch {} }, lang);
  const page = await ctx.newPage();
  // collapsed <details> text is not in innerText, so open every one first
  const text = async () => (await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => { d.open = true; })), await page.locator("main").innerText()).split("\n").map(norm).filter(Boolean);
  for (const p of ["", "setup", "glossary"]) {
    await page.goto(`${BASE}/${p}`); await page.waitForTimeout(500);
    out[`${lang}:/${p}`] = [await text()];
  }
  for (const lab of LABS) {
    await page.goto(`${BASE}/${lab}`); await page.waitForTimeout(500);
    const steps = [];
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(450); // results show at once; no "Do it" button any more
      // reveal buttons (A03 "Show the next formula") and slow actions, if any; never the Back/Next buttons
      for (let k = 0; k < 6; k++) {
        const b = page.locator("main [data-doit], main button.btn.primary:not([data-check]):not([data-nextq]):not([data-next]):not([data-next-top]):not([disabled])").first();
        if (await b.count() === 0) break;
        await b.click(); await page.waitForTimeout(450);
      }
      let t = await text();
      if (await page.locator("main [data-quiz]").count()) {
        // quiz: answer each question once so every question and its feedback is captured
        for (let q = 0; q < 6; q++) {
          const opt = page.locator("main [data-quiz] [role=radio]").first();
          if (await opt.count() === 0) break;
          await opt.click(); await page.locator("main [data-check]").click(); await page.waitForTimeout(150);
          t = t.concat(await text());
          const nq = page.locator("main [data-nextq]");
          if (await nq.count()) { await nq.click(); await page.waitForTimeout(150); t = t.concat(await text()); }
        }
      }
      steps.push(t);
      const next = page.locator("main [data-next]");
      if (await next.count() === 0 || await next.isDisabled()) break;
      await next.click(); await page.waitForTimeout(200);
    }
    out[`${lang}:/${lab}`] = steps;
  }
  await ctx.close();
}
await browser.close();
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => `${k}: ${v.length} step(s)`).join("\n"));
