"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { Boundary, Button, Callout, Icon, Kbd } from "@/components/ds";
import { Bad, Good, Metric } from "@/components/ui";
import { COURSE, useLabProgress, useSticky, useStore, useT, type L, type LabProgress } from "@/lib/state";

export type Step = { title: L; Comp: ComponentType };
export type QuizItem = { q: L; opts: L[]; right: number; why: L };

function Remember({ points }: { points: L[] }) {
  const T = useT();
  return (
    <Callout kind="remember" icon="bulb">
      <h3>{T("Remember this", "Ye yaad rakhein")}</h3>
      <ul>
        {points.map((p, i) => <li key={i}>{T(p)}</li>)}
      </ul>
    </Callout>
  );
}

function Confetti() {
  const colors = ["var(--c-blue)", "var(--c-red)", "var(--c-green)", "var(--c-orange)"];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 4.2 + 2) % 100}%`, background: colors[i % 4], animationDelay: `${(i % 6) * 60}ms` }} />
      ))}
    </div>
  );
}

function Quiz({ lab, items, titles }: { lab: string; items: QuizItem[]; titles: L[] }) {
  const T = useT();
  const [answers, setAnswers] = useSticky<(number | null)[]>(`quizv2_${lab}`, items.map(() => null));
  const given = items.map((_, i) => answers[i] ?? null);
  const firstOpen = given.findIndex((a) => a === null);
  const [cur, setCur] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const q = cur ?? (firstOpen === -1 ? items.length : firstOpen);
  const summary = q >= items.length;
  const it = items[q];
  const committed = !summary ? given[q] : null;
  const score = given.filter((a, i) => a === items[i].right).length;
  const wrong = given.map((a, i) => (a !== null && a !== items[i].right ? i : -1)).filter((i) => i >= 0);

  const check = () => {
    if (pick === null || committed !== null) return;
    const n = [...given]; n[q] = pick; setAnswers(n);
  };
  const advance = () => { setPick(null); setCur(q + 1); };

  useEffect(() => {
    if (summary) return;
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const d = Number(e.key);
      if (committed === null && d >= 1 && d <= it.opts.length) { setPick(d - 1); e.preventDefault(); }
      if (e.key === "Enter" && !t.closest("button, a")) {
        e.preventDefault();
        if (committed === null) check(); else advance();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const dots = (
    <div className="qdots" aria-hidden="true">
      {items.map((x, i) => <i key={i} className={given[i] !== null ? (given[i] === x.right ? "ok" : "bad") : i === q ? "cur" : ""} />)}
    </div>
  );

  if (summary) {
    const perfect = score === items.length;
    return (
      <>
        <p>{T("Answer the 3 questions. You get feedback at once.", "3 sawalon ke jawab dein. Jawab foran milega.")}</p>
        {dots}
        <div className="card finish" role="status">
          {perfect && <Confetti />}
          <div className="big" aria-hidden="true"><Icon name="trophy" /></div>
          <Metric label={T("Your score", "Aap ka score")} value={<>{score} / {items.length}</>} />
          <p className="caption">{T("Steps completed", "Mukammal qadam")}: {titles.length}</p>
          <ul style={{ listStyle: "none", padding: 0, textAlign: "left", display: "inline-block" }}>
            {titles.map((t, i) => <li key={i}><Icon name="check" /> {i + 1}. {T(t)}</li>)}
          </ul>
          <div>
            {wrong.length > 0 && (
              <Button onClick={() => { const n = [...given]; wrong.forEach((i) => (n[i] = null)); setAnswers(n); setCur(null); setPick(null); }}>
                <Icon name="reset" /> {T("Retry the wrong answers", "Ghalat jawab dobara karein")}
              </Button>
            )}
            <NextLab lab={lab} />
          </div>
        </div>
      </>
    );
  }

  return (
    <div data-quiz>
      <p>{T("Answer the 3 questions. You get feedback at once.", "3 sawalon ke jawab dein. Jawab foran milega.")}</p>
      {dots}
      <div className="quiz-q" role="radiogroup" aria-label={`${q + 1}. ${T(it.q)}`}>
        <p><b>{q + 1}. {T(it.q)}</b></p>
        {it.opts.map((o, j) => {
          const state = committed === null ? "" : j === it.right ? "right" : j === committed ? "wrong" : "";
          return (
            <button key={j} type="button" role="radio" aria-checked={(committed ?? pick) === j} disabled={committed !== null}
              className={`qopt ${state}`} onClick={() => setPick(j)}>
              <Kbd>{j + 1}</Kbd>
              <span style={{ flex: 1 }}>{T(o)}</span>
              {state === "right" && <Icon name="check" label={T("Correct", "Sahi")} />}
              {state === "wrong" && <Icon name="err" label={T("Your answer: wrong", "Aap ka jawab: ghalat")} />}
            </button>
          );
        })}
        {committed !== null && committed === it.right && <Good>✅ {T("Correct! ", "Bilkul sahi! ")}{T(it.why)}</Good>}
        {committed !== null && committed !== it.right && (
          <Bad>
            ❌ {T("Not quite. ", "Theek nahi. ")}{T("The right answer is: ", "Sahi jawab hai: ")}{T(it.opts[it.right])}. {T(it.why)}
          </Bad>
        )}
      </div>
      {committed === null ? (
        <Button kind="primary" data-check disabled={pick === null} onClick={check}>{T("Check answer", "Jawab check karein")} <Kbd>Enter</Kbd></Button>
      ) : (
        <Button kind="primary" data-nextq onClick={advance}>{q === items.length - 1 ? T("See my score", "Mera score dekhein") : T("Next question", "Agla sawal")} <Kbd>Enter</Kbd></Button>
      )}
    </div>
  );
}

function NextLab({ lab }: { lab: string }) {
  const T = useT();
  const i = COURSE.findIndex((c) => c.id === lab);
  const next = COURSE[i + 1];
  return next ? (
    <Link className="btn primary" href={`/${next.id}`}>{T("Next lesson", "Agla sabaq")}: {next.code} {next.name} <Icon name="next" /></Link>
  ) : (
    <Link className="btn primary" href="/"><Icon name="home" /> {T("Back to the start", "Shuru par wapas")}</Link>
  );
}

/** The original lab task (wording from the lab script / course screen) and the steps this app took for it. */
export type LabTask = { name?: string; task?: L[]; todo?: string };

function LabTaskCard({ info, steps, open }: { info: LabTask; steps: Step[]; open: boolean }) {
  const T = useT();
  return (
    <details className="labtask" open={open} key={String(open)}>
      <summary><Icon name="info" /> {T("Lab task: what it was and what we did", "Lab ka kaam: asal kaam kya tha aur hum ne kya kiya")}</summary>
      <div className="labtask-grid">
        <section>
          <h3>{T("Actual lab task", "Asal lab ka kaam")}{info.name ? ` · ${info.name}` : ""}</h3>
          {info.task ? (
            <ol>{info.task.map((t, i) => <li key={i}>{T(t)}</li>)}</ol>
          ) : (
            <p className="caption">TODO(content): {info.todo}</p>
          )}
        </section>
        <section>
          <h3>{T("What we have done", "Hum ne kya kiya")}</h3>
          <ol>{steps.map((s, i) => <li key={i}>{T(s.title)}</li>)}</ol>
        </section>
      </div>
    </details>
  );
}

/** steps = [{title, Comp}]. Adds Remember and Quiz steps, with Back / Next. */
export function Lesson({ lab, title, steps, remember, quiz, labTask }: { lab: string; title: L; steps: Step[]; remember: L[]; quiz: QuizItem[]; labTask?: LabTask }) {
  const T = useT();
  const { setVal, vals, ready } = useStore();
  const all: Step[] = useMemo(
    () => [
      ...steps,
      { title: ["Remember this", "Ye yaad rakhein"], Comp: () => <Remember points={remember} /> },
      { title: ["Quiz", "Quiz"], Comp: () => <Quiz lab={lab} items={quiz} titles={steps.map((s) => s.title)} /> },
    ],
    [steps, remember, quiz, lab],
  );
  const total = all.length;
  const [stored, setStep] = useSticky<number>(`${lab}_step`, 0);
  const n = Math.min(stored, total - 1);
  const Cur = all[n].Comp;
  const lp = useLabProgress(lab);
  const prog = vals["prog_" + lab] as LabProgress | undefined;
  const answers = (vals[`quizv2_${lab}`] as (number | null)[] | undefined) ?? [];
  const finished = quiz.length > 0 && quiz.every((_, i) => answers[i] !== null && answers[i] !== undefined);

  // record visited steps, the last time, and whether the quiz is finished
  useEffect(() => {
    if (!ready) return;
    const visited = prog?.visited ?? [];
    if (visited.includes(n) && (prog?.finished ?? false) === finished && prog?.total === total) return;
    setVal("prog_" + lab, { visited: visited.includes(n) ? visited : [...visited, n], total, finished: finished || (prog?.finished ?? false), at: Date.now() } satisfies LabProgress);
  }, [ready, n, finished, total, lab, prog, setVal]);

  // keyboard: left / right arrows move between steps (not while a slider or field has focus)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [role=slider], [role=tablist]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" && n < total - 1) setStep(n + 1);
      if (e.key === "ArrowLeft" && n > 0) setStep(n - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const visited = new Set(prog?.visited ?? []);
  return (
    <div className="lesson">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <span className="cur" aria-current="page">{lab.toUpperCase()}</span>
      </nav>
      <h1>{T(title)}</h1>
      <ol className="stepper" aria-label={T("Lesson progress", "Sabaq ki progress")}>
        {all.map((s, i) => {
          const reachable = i <= n || visited.has(i) || i <= lp.done;
          const isDone = visited.has(i) && i !== n;
          return (
            <li key={i}>
              <button type="button" disabled={!reachable} className={isDone ? "done" : ""} aria-current={i === n ? "step" : undefined}
                aria-label={`${T("Step", "Qadam")} ${i + 1}: ${T(s.title)}`} title={T(s.title)} onClick={() => setStep(i)}>
                <span className="num">{isDone ? <Icon name="check" /> : i + 1}</span>
                <span className="t">{T(s.title)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="caption">{T("Step", "Qadam")} {n + 1} {T("of", "/")} {total}</p>
      {labTask ? <LabTaskCard info={labTask} steps={steps} open={n === 0} /> : null}
      <h2>{n + 1}. {T(all[n].title)}</h2>
      {ready ? (
        <div className="stepin" key={n}><Boundary resetKey={n}><Cur /></Boundary></div>
      ) : null}
      <div className="footer">
        <Button disabled={n === 0} title={T("Previous step (←)", "Pichla qadam (←)")} onClick={() => setStep(n - 1)}><Icon name="back" /> {T("Back", "Peechay")}</Button>
        <span className="mid">{n + 1} / {total}</span>
        <Button kind="primary" data-next disabled={n === total - 1} title={T("Next step (→)", "Agla qadam (→)")} onClick={() => setStep(n + 1)}>{T("Next", "Aagay")} <Icon name="next" /></Button>
      </div>
    </div>
  );
}
