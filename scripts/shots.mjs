// Screenshots of every page (and every lesson step) for before/after comparison.
// Usage: node scripts/shots.mjs <outDir> [--widths 1440,390] [--langs en,ur] [--themes light,dark] [--steps all|first] [--base http://localhost:3100]
// Needs `next start -p 3100` running. Files: <outDir>/<page>[-sN]-<width>-<lang>-<theme>.jpg
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const args = process.argv.slice(2);
const out = args[0];
const opt = (name, def) => { const i = args.indexOf("--" + name); return i >= 0 ? args[i + 1] : def; };
const widths = opt("widths", "1440,390").split(",").map(Number);
const langs = opt("langs", "en,ur").split(",");
const themes = opt("themes", "light").split(",");
const steps = opt("steps", "first");
const BASE = opt("base", "http://localhost:3100");
// page names work with or without a leading slash ("a02,home" also works under Git Bash, which rewrites "/a02" into a Windows path)
const PAGES = opt("pages", "/,/setup,/glossary,/lessons,/numbers,/formulas,/review,/a01,/a02,/a03,/a04,/a05,/a06").split(",").map((p) => (p === "home" || p === "" ? "/" : p.startsWith("/") ? p : "/" + p));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
let n = 0;
for (const width of widths) for (const lang of langs) for (const theme of themes) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 800 ? 844 : 900 } });
  await ctx.addInitScript(([l, t]) => { try { localStorage.setItem("voice-lab-lang", l); localStorage.setItem("voice-lab-theme", t); } catch {} }, [lang, theme]);
  const page = await ctx.newPage();
  for (const p of PAGES) {
    const name = p === "/" ? "home" : p.slice(1).replace(/\//g, "_");
    await page.goto(BASE + p); await page.waitForTimeout(700);
    const shot = async (suffix) => { await page.screenshot({ path: `${out}/${name}${suffix}-${width}-${lang}-${theme}.jpg`, type: "jpeg", quality: 72 }); n++; };
    const isLab = /^\/a0\d$/.test(p);
    if (isLab) await page.waitForTimeout(450); else await shot("");
    if (isLab) {
      const doit = async () => { await page.waitForTimeout(450); };
      await page.evaluate(() => window.scrollTo(0, 0)); await shot("-s1");
      if (steps === "all") {
        for (let i = 2; i <= 12; i++) {
          const nx = page.locator("main [data-next]").first();
          if (!(await nx.count()) || (await nx.isDisabled())) break;
          await nx.click(); await page.waitForTimeout(400); await doit(); await page.evaluate(() => window.scrollTo(0, 0)); await shot(`-s${i}`);
        }
      }
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`wrote ${n} screenshots to ${out}`);
