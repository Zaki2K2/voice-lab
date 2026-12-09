// Compares a fresh crawl against docs/content-baseline.json.
// Every baseline line (whitespace-normalised) must still appear in the same page/step text.
// Usage: node scripts/content-check.mjs <new-crawl.json>
import { readFileSync } from "node:fs";
const norm = (s) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
const base = JSON.parse(readFileSync("docs/content-baseline.json", "utf8"));
const now = JSON.parse(readFileSync(process.argv[2], "utf8"));
// text that belongs to the old navigation chrome and is allowed to change
const CHROME = [/^(Step|Qadam) \d+ (of|\/) \d+$/, /^(⬅ )?(Back|Peechay)$/, /^(Next|Aagay)( ➡)?$/, /^(⬅ )?(Back|Peechay)\s*(Next|Aagay)( ➡)?$/, /^\d+ \/ \d+$/, /^Lab (Name|Naam)$/ /* header cells of the Home table, replaced by lesson cards */];
let missing = 0, total = 0;
for (const [key, steps] of Object.entries(base)) {
  const got = now[key];
  if (!got) { console.log(`MISSING PAGE ${key}`); missing++; continue; }
  steps.forEach((lines, i) => {
    const hay = norm((got[i] ?? []).join(" "));
    for (const line of lines) {
      if (CHROME.some((r) => r.test(line))) continue;
      total++;
      if (!hay.includes(norm(line))) { missing++; console.log(`${key} step ${i + 1}: ${line.slice(0, 120)}`); }
    }
  });
}
console.log(`\nchecked ${total} lines, ${missing} missing`);
process.exit(missing ? 1 : 0);
