"use client";
import type { ComponentType } from "react";
import { useSticky, useT, type L } from "@/lib/state";
import { Bad, Good } from "@/components/ui";

export type Step = { title: L; Comp: ComponentType };
export type QuizItem = { q: L; opts: L[]; right: number; why: L };

function Remember({ points }: { points: L[] }) {
  const T = useT();
  return (
    <div className="box success">
      <h3>{T("Remember this", "Ye yaad rakhein")}</h3>
      <ul>
        {points.map((p, i) => <li key={i}>{T(p)}</li>)}
      </ul>
    </div>
  );
}

function Quiz({ lab, items }: { lab: string; items: QuizItem[] }) {
  const T = useT();
  const [a0, s0] = useSticky<number | null>(`quiz_${lab}_0`, null);
  const [a1, s1] = useSticky<number | null>(`quiz_${lab}_1`, null);
  const [a2, s2] = useSticky<number | null>(`quiz_${lab}_2`, null);
  const answers = [a0, a1, a2];
  const setters = [s0, s1, s2];
  let score = 0;
  return (
    <>
      <p>{T("Answer the 3 questions. You get feedback at once.", "3 sawalon ke jawab dein. Jawab foran milega.")}</p>
      {items.map((it, i) => {
        const a = answers[i];
        if (a === it.right) score++;
        return (
          <div key={i} className="quiz-q">
            <p><b>{i + 1}. {T(it.q)}</b></p>
            {it.opts.map((o, j) => (
              <label key={j} className="radio">
                <input type="radio" name={`q${lab}${i}`} checked={a === j} onChange={() => setters[i](j)} /> {T(o)}
              </label>
            ))}
            {a !== null && a === it.right && <Good>✅ {T("Correct! ", "Bilkul sahi! ")}{T(it.why)}</Good>}
            {a !== null && a !== it.right && (
              <Bad>
                ❌ {T("Not quite. ", "Theek nahi. ")}{T("The right answer is: ", "Sahi jawab hai: ")}{T(it.opts[it.right])}. {T(it.why)}
              </Bad>
            )}
          </div>
        );
      })}
      {answers.every((a) => a !== null) && (
        <div className="metric">
          <div className="metric-label">{T("Your score", "Aap ka score")}</div>
          <div className="metric-value">{score} / {items.length}</div>
        </div>
      )}
    </>
  );
}

/** steps = [{title, Comp}]. Adds Remember and Quiz steps, with Back / Next. */
export function Lesson({ lab, title, steps, remember, quiz }: { lab: string; title: L; steps: Step[]; remember: L[]; quiz: QuizItem[] }) {
  const T = useT();
  const all: Step[] = [
    ...steps,
    { title: ["Remember this", "Ye yaad rakhein"], Comp: () => <Remember points={remember} /> },
    { title: ["Quiz", "Quiz"], Comp: () => <Quiz lab={lab} items={quiz} /> },
  ];
  const total = all.length;
  const [stored, setStep] = useSticky<number>(`${lab}_step`, 0);
  const n = Math.min(stored, total - 1);
  const Cur = all[n].Comp;
  return (
    <div>
      <h1>{T(title)}</h1>
      <div className="progress" role="progressbar" aria-valuenow={n + 1} aria-valuemax={total}>
        <div style={{ width: `${((n + 1) / total) * 100}%` }} />
      </div>
      <p className="caption">{T("Step", "Qadam")} {n + 1} {T("of", "/")} {total}</p>
      <h2>{n + 1}. {T(all[n].title)}</h2>
      <Cur key={n} />
      <hr />
      <div className="nav-row">
        <button className="btn" disabled={n === 0} onClick={() => setStep(n - 1)}>⬅ {T("Back", "Peechay")}</button>
        <button className="btn primary" disabled={n === total - 1} onClick={() => setStep(n + 1)}>{T("Next", "Aagay")} ➡</button>
      </div>
    </div>
  );
}
