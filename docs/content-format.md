# Content format: one file per lab

Target (phase 4): `content/labs/a01.ts` ... `a06.ts` hold every word a learner reads in a lab. `lab/aNN.tsx` keeps only code: sliders, plots, audio, maths. Content files are plain data: no React, no `@/` imports. Only `import type { ... } from "./types"`. Allowed in the file: string/template literals, arrow functions that build strings from numbers, `Math.*`, `Number#toFixed`, ternaries.

## Types (`content/labs/types.ts`, types only)

```ts
/** Existing bilingual text, exactly as today: [English, Roman Urdu]. */
export type L = readonly [en: string, ur: string];
/** Object form: English only (no Urdu exists yet) and/or NEW(text). */
export type LO = { en: string; ur?: string; new?: true; id?: string };
export type Txt = L | LO;
/** Text that depends on numbers. V = the values the lab component computed. */
export type Dyn<V> = Txt | ((v: V) => Txt);
export type Fx<V> = string | ((v: V) => string); // formulas are language-neutral

export type FormulaDef<V> = { text: Fx<V>; primary?: boolean }; // primary = the one large formula; the rest go in the expander

/** One block of old step content. A merged step has several parts. */
export type Part<V = Record<string, never>> = {
  id: string;                         // stable, kebab-case, e.g. "nyquist"
  what: Txt | { goal: Txt; rest: Txt }; // old Head "What we are doing". Split form only when >2 sentences; goal + " " + rest must equal the original text
  why: Txt;                           // old Head "Why"
  analogy?: Txt;                      // old Head analogy
  termBox?: Txt;                      // old <Term>: shown first in "Word help"
  terms: string[];                    // exact names from lab/glossary.ts TERMS, for "Word help"
  labels?: Record<string, Dyn<V>>;    // slider labels, plot axis/series labels, table headers, button text
  see?: Record<string, Dyn<V>>;       // old <See>: one "What you see" line per block, keyed
  notes?: Record<string, Dyn<V>>;     // old <Warn>/<Good>/<Bad> text, captions, list items
  formulas?: Record<string, FormulaDef<V>>;
  plotAlt?: Record<string, Dyn<V>>;   // one-line plot description (EN+UR). All NEW(text) (PRD 4.10)
};

export type Step<V = never> = {
  id: string;
  title: Txt;
  goal?: { part: string; of?: "what" | "goal" }; // optional pointer; default = first part's goal
  parts: Part<V>[];                   // 1 part normally; 2+ for a merged step
};

export type QuizItem = { q: Txt; opts: Txt[]; right: number; why: Txt };
export type LabTask = { name?: string; task?: Txt[]; todo?: string };

export type Lab = {
  id: "a01" | "a02" | "a03" | "a04" | "a05" | "a06";
  code: string;                       // "A02"
  title: Txt;
  steps: Step<any>[];                 // content steps only; the Finish page is not listed
  remember: Txt[];                    // 3-5 points
  quiz: QuizItem[];
  labTask?: LabTask;
  minutes?: number;                   // not in the repo today: leave undefined + TODO(content)
};
```
Each `Step`'s `V` is declared next to the lab component (`type A02Nyquist = { fs: number; f: number; limit: number; eff: number }`) and imported as a type only. `steps` uses a per-step generic in practice; `any` is the erasure at array level.

Finish page = `remember` (list) -> `quiz` -> Done button -> next lesson. `labTask` is the small collapsed "Check with the real lab script" card. Step count for the roadmap and progress = `lab.steps.length + 1`; `COURSE` in `lib/state.tsx` is derived from this, never typed by hand.

## Rules
1. Source text is moved verbatim. Same characters, same punctuation (including the emoji prefixes in Warn/Good text and the unicode minus in `5000 − 8000`). `scripts/content-check.mjs` stays the proof.
2. Dynamic strings are functions of `V`. Numbers are formatted inside the content function with the same call the code uses today (`limit.toFixed(0)`, `Math.abs(eff).toFixed(0)`), so rendered text is identical. Values that need a helper from `lib/util` (`nf`, `bits`, `pyRound`) are computed by the component and passed in `V` as ready strings (`v.b16`), because content imports nothing.
3. Branches (`f > limit`) live inside the function, one key per displayed block, so the component just calls `c.see.nyq(v)`.
4. Formulas stay plain strings (monospace `pre`, numbers flash on change). One formula per step may be `primary: true` (the large one). `tex?` for KaTeX is out of scope for the labs unless the plain string and the TeX render the same symbols.
5. English-only strings that exist today (slider "Sample rate fs (Hz)", plot titles) are `{ en: "..." }` with no `ur`. The reader gets English and the key is listed in `docs/missing-translations.md`. Never machine-translate silently.
6. `terms` must exist in `TERMS`; a unit test (`tests/unit/content.test.ts`) checks this, that `en`/`ur` both exist when `ur` is not omitted on purpose, that `right < opts.length`, that every `new: true` id is in `docs/new-text.md` and the reverse, and that `goal + " " + rest` equals the baseline `what`.

## NEW(text)
A sentence the migration had to add (a connecting goal, a plot description, a Roman Urdu UI label I drafted). Write it as an object and give it an id:
```ts
{ en: "We use the sample chosen above: " , ur: "Hum upar chuna hua sample use karte hain: ", new: true, id: "a04.encdec.sample-note" }
```
Register `id`, file, key, EN, UR and reason in `docs/new-text.md` (owner: the agent that adds it). `ur` may be omitted on a NEW item; it is then also listed in `docs/missing-translations.md`. Maximum: one short neutral sentence per merged step. No NEW explanations, facts, numbers or questions.

## UI strings (`content/ui.ts`)
Menus, buttons, headings, labels, table headers, empty states, errors, My voice text.
```ts
export const UI = {
  "nav.learn":      { en: "Learn",        ur: "Seekhein", new: true },
  "step.of":        { en: "Step {n} of {total}", ur: "Qadam {n} / {total}" },
  "lesson.back":    { en: "Back",         ur: "Peechay" },
  "plot.alt.label": { en: "Plot description" },           // no ur: falls back to EN
} as const satisfies Record<string, LO>;
export type UiKey = keyof typeof UI;
```
`useUi()` (in `lib/i18n.ts`) returns `t(key, vars?)`: `{name}` placeholders are replaced; missing `ur` shows `en`. Keys are namespaced (`nav.`, `lesson.`, `finish.`, `voice.`, `dev.`, `glossary.`). Existing strings keep their exact wording; drafted Roman Urdu is `new: true` and goes to `docs/new-text.md`. A unit test lists every entry without `ur` and fails if it is absent from `docs/missing-translations.md`. After phase 5 no `T("...", "...")` string literal remains in `app/`, `components/`, `lab/` (grep check).

## Worked example: A02 step 2 "Nyquist: the speed limit"

Today (`lab/a02.tsx` S2 + S2Body): Head (what, why, no analogy), Term "Frequency", two sliders, one Formula, plot with a "fake tone" series when f > limit, then either Warn+See or Good+See. Result as content (`content/labs/a02.ts`):

```ts
import type { Part } from "./types";

export type NyquistV = { fs: number; f: number; limit: number; eff: number }; // limit = fs/2, eff = aliasOf(f, fs).eff

export const nyquist: Part<NyquistV> = {
  id: "nyquist",
  what: ["Nyquist rule: to catch a tone you need MORE than 2 samples in every wave. So the highest tone you can keep is half of the sample rate: fs / 2.",
         "Nyquist ka usool: kisi tone ko pakadne ke liye har wave mein 2 se ZYADA samples chahiye. Is liye sab se oonchi tone jo hum rakh sakte hain sample rate ka aadha hai: fs / 2."],
  why: ["Phone audio has fs = 8000 Hz, so it can keep tones only up to 4000 Hz. Higher tones are lost, or worse, turn into a fake tone.",
        "Phone audio ka fs = 8000 Hz hai, is liye wo sirf 4000 Hz tak ki tone rakh sakta hai. Us se oonchi tone ya to kho jati hai, ya (us se bura) nakli tone ban jati hai."],
  termBox: ["Frequency (f) = how many waves happen in one second, in Hz. A high f sounds like a high, thin sound.",
            "Frequency (f) = ek second mein kitni waves aati hain, Hz mein. Bara f matlab oonchi, patli awaaz."],
  terms: ["Frequency (f)", "Sample rate (fs)", "Nyquist limit"], // names exactly as in TERMS (verify)
  labels: {
    fs: { en: "Sample rate fs (Hz)" },                                   // English only today
    f: ["Tone frequency f (Hz)", "Tone ki frequency f (Hz)"],
    xlabel: { en: "Time (s)  (only 3 thousandths of a second)" },
    real: (v) => ({ en: `real tone ${v.f} Hz` }),
    samples: { en: "samples" },
    fake: (v) => ({ en: `fake tone ${Math.abs(v.eff).toFixed(0)} Hz` }),
  },
  formulas: {
    limit: { primary: true, text: (v) => `Nyquist limit = fs / 2 = ${v.fs} / 2 = ${v.limit.toFixed(0)} Hz` },
  },
  notes: {
    above: (v) => [`⚠ f = ${v.f} Hz is ABOVE the limit ${v.limit.toFixed(0)} Hz. The samples will pretend to be a ${Math.abs(v.eff).toFixed(0)} Hz tone!`,
                   `⚠ f = ${v.f} Hz limit ${v.limit.toFixed(0)} Hz se UPAR hai. Samples ${Math.abs(v.eff).toFixed(0)} Hz ki nakli tone ban jayenge!`],
    below: (v) => [`✅ f = ${v.f} Hz is below the limit ${v.limit.toFixed(0)} Hz. The dots describe the wave correctly.`,
                   `✅ f = ${v.f} Hz limit ${v.limit.toFixed(0)} Hz se neeche hai. Dots wave ko sahi bayan karte hain.`],
  },
  see: {
    wave: (v) => v.f > v.limit
      ? [`The red dots also sit exactly on the green dashed wave of ${Math.abs(v.eff).toFixed(0)} Hz. The computer cannot tell the two waves apart. It will play the fake one.`,
         `Laal dots ${Math.abs(v.eff).toFixed(0)} Hz ki hari dashed wave par bhi bilkul baithte hain. Computer dono waves mein farq nahi kar sakta. Wo nakli wali bajayega.`]
      : ["There are more than 2 dots in every wave, so only ONE wave fits through the dots. Now slide f above the limit and watch what happens.",
         "Har wave mein 2 se zyada dots hain, is liye dots se sirf EK wave guzar sakti hai. Ab f ko limit se upar le jayein aur dekhein kya hota hai."],
  },
  plotAlt: {
    wave: { en: "Plot: the real tone and the sample dots; above the limit a dashed line shows the fake tone.", ur: "Plot: asli tone aur sample dots; limit se upar dashed line nakli tone dikhati hai.", new: true, id: "a02.nyquist.plotalt.wave" },
  },
};
```
Component side (`lab/a02.tsx`, code only): computes `fs, f, limit = fs/2, eff`, builds `v: NyquistV`, and renders `<Fx f={c.formulas.limit} v={v}/>`, `<StatusNote tone={f > limit ? "warn" : "ok"} t={f > limit ? c.notes.above(v) : c.notes.below(v)}/>`, `<See t={c.see.wave(v)}/>`. Output strings are character-identical to today.

In the merged step (see docs/step-mapping.md) this `Part` becomes the second part of step `sample-nyquist`; nothing in the part changes.

Note: the three `terms` names exist in `lab/glossary.ts`. For other steps the migrator derives `terms` by running the same matcher as `Rich` over the part's text, then checks the result by hand.
