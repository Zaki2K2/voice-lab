import type { Page } from "@playwright/test";

export const LABS = ["a01", "a02", "a03", "a04", "a05", "a06"];
export const PAGES = ["/", "/setup", "/glossary", ...LABS.map((l) => "/" + l)];

/** Collects console errors and uncaught exceptions. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  return errors;
}

/** Results show at once (no "Do it" button any more): just let the step render. */
export async function settle(page: Page) {
  await page.waitForTimeout(400);
}

export async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => { try { localStorage.setItem("voice-lab-theme", t); } catch {} }, theme);
}
