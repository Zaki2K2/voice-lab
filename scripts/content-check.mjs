// Compares a fresh crawl against docs/content-baseline.json.
// Every baseline line (whitespace-normalised) must still appear in the same page/step text.
// Usage: node scripts/content-check.mjs <new-crawl.json>
import { existsSync, readFileSync } from "node:fs";
const norm = (s) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
const base = JSON.parse(readFileSync("docs/content-baseline.json", "utf8"));
const now = JSON.parse(readFileSync(process.argv[2], "utf8"));
// baseline lines whose plot-colour word was changed on purpose (docs/content-exceptions.json: { "<old line>": "<new line>" }; a value of null = intentionally removed from the learner UI, see docs/todo-content.md)
const EXC = existsSync("docs/content-exceptions.json") ? JSON.parse(readFileSync("docs/content-exceptions.json", "utf8")) : {};
// text that belongs to the old navigation chrome and is allowed to change
const CHROME = [/^(Step|Qadam) \d+ (of|\/) \d+$/, /^(⬅ )?(Back|Peechay)$/, /^(Next|Aagay)( ➡)?$/, /^(⬅ )?(Back|Peechay)\s*(Next|Aagay)( ➡)?$/, /^\d+ \/ \d+$/, /^Lab (Name|Naam)$/ /* header cells of the Home table, replaced by lesson cards */, /^(Do it|Karke dekhein)$/ /* heading of the removed "Do it" gate */, /^(Run again|Dobara chalayein)$/];
const STEPPER_CAPTION = /^(Step|Qadam) \d+ (of|\/) \d+$/;
let missing = 0, total = 0;
for (const [key, steps] of Object.entries(base)) {
  const got = now[key];
  if (!got) { console.log(`MISSING PAGE ${key}`); missing++; continue; }
  steps.forEach((lines0, i) => {
    // old named stepper: after "Home / A0x / <lab title>" came "1, title, 2, title, ..." up to the "Step x of N" caption (also in the repeated page text of the quiz steps); the new numbered dots have no text
    const lines = [];
    for (let j = 0; j < lines0.length; j++) {
      lines.push(lines0[j]);
      if (lines0[j] === "Home" && lines0[j + 1] === "/" && /^A0\d$/.test(lines0[j + 2] ?? "")) {
        const cap = lines0.findIndex((l, q) => q > j + 3 && STEPPER_CAPTION.test(l));
        lines.push(lines0[j + 1], lines0[j + 2], lines0[j + 3]);
        j = cap > 0 ? cap - 1 : j + 3;
      }
    }
    const hay = norm((got[i] ?? []).join(" "));
    for (const line of lines) {
      if (CHROME.some((r) => r.test(line))) continue;
      total++;
      if (EXC[line] === null) continue; // intentionally removed from the learner UI, see docs/todo-content.md
      if (!hay.includes(norm(EXC[line] ?? line))) { missing++; console.log(`${key} step ${i + 1}: ${line.slice(0, 120)}`); }
    }
  });
}
console.log(`\nchecked ${total} lines, ${missing} missing`);
process.exit(missing ? 1 : 0);
