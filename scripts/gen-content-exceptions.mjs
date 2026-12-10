// Writes docs/content-exceptions.json: baseline lines whose plot-colour word was changed on purpose (phase 1, colour-blind-safe palette).
// Format: { "<old baseline line>": "<new line>" }. content-check.mjs then checks those lines in their new form.
import { readFileSync, writeFileSync } from "node:fs";
const base = JSON.parse(readFileSync("docs/content-baseline.json", "utf8"));
const RULES = [
  [/The red dots are the samples/, "The orange dots are the samples"],
  [/Laal nuqte \(dots\) samples hain/, "Narangi nuqte (dots) samples hain"],
  [/The red dots also sit exactly on the green dashed wave/, "The orange dots also sit exactly on the grey dashed wave"],
  [/Laal dots (\d+ Hz) ki hari dashed wave/, "Narangi dots $1 ki grey dashed wave"],
  [/the red curve climbs steeply/, "the orange curve climbs steeply"],
  [/laal curve seedhi line/, "narangi curve seedhi line"],
  [/the red dotted lines are the maximum/, "the orange dotted lines are the maximum"],
  [/laal dotted lines maximum/, "narangi dotted lines maximum"],
  [/the red bar is your frame/, "the orange bar is your frame"],
  [/The red bar on the top picture/, "The orange bar on the top picture"],
  [/laal patti 20 ms/, "narangi patti 20 ms"],
  [/The green area is where it is above the red threshold line/, "The grey area is where it is above the orange threshold line"],
  [/background noise turns green too/, "background noise turns grey too"],
  [/Hara hissa wo jagah hai jahan wo laal threshold line/, "Grey hissa wo jagah hai jahan wo narangi threshold line"],
  [/background shor bhi hara ho jata hai/, "background shor bhi grey ho jata hai"],
  [/The red dotted lines are the limits/, "The orange dotted lines are the limits"],
  [/Laal dotted lines 16-bit ruler/, "Narangi dotted lines 16-bit ruler"],
  [/stays inside the red limits/, "stays inside the orange limits"],
  [/Wave laal hadon ke andar/, "Wave narangi hadon ke andar"],
  [/The red line sits (\d+) dB above it\. Frames above the red line are speech/, "The orange line sits $1 dB above it. Frames above the orange line are speech"],
  [/Laal line us se (\d+) dB upar hai\. Laal line se upar/, "Narangi line us se $1 dB upar hai. Narangi line se upar"],
];
const out = {};
for (const steps of Object.values(base)) for (const lines of steps) for (const line of lines) {
  let n = line;
  for (const [re, to] of RULES) n = n.replace(re, to);
  if (n !== line) out[line] = n;
}
// Explicit, documented removal: developer placeholders hidden from learners (value null; see docs/todo-content.md). Nothing else may be removed this way.
const REMOVED = ["TODO(content): the original lab task for A01 is not in the repo (L1/ only holds system_map.png and test_tone_440hz.wav). Paste the task text.", /* heading of the hidden half: */ "Actual lab task", "Asal lab ka kaam"];
for (const r of REMOVED) out[r] = null;
writeFileSync("docs/content-exceptions.json", JSON.stringify(out, null, 1) + "\n");
console.log(Object.keys(out).length + " exceptions");
