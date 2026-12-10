import { chromium } from "@playwright/test";
const [,, url, out, w, theme] = process.argv;
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: +w, height: 1000 } });
await ctx.addInitScript((t) => localStorage.setItem("voice-lab-theme", t), theme);
const p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(800);
await p.locator("main [data-doit]").first().click().catch(() => {}); await p.waitForTimeout(700);
await p.screenshot({ path: out }); await b.close();
