"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, Callout, EmptyState, Icon, Kbd } from "@/components/ds";
import { STAGES, lessonsOf } from "@/content";
import { DEFAULT_PASS_MARK } from "@/features/progress/rules";
import { useT } from "@/lib/state";

type Q = { lesson: string; question: string; options: string[]; answer: number; why: string };

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export function StageCheck({ stageId, practice }: {
  stageId: string;
  practice?: { title: string; href: string; questions: Q[] };
}) {
  const T = useT();
  const stage = STAGES.find((s) => s.id === stageId);
  const title = practice?.title ?? stage?.title;
  const [seed, setSeed] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const qs: Q[] = useMemo(
    () => shuffle(lessonsOf(stageId).flatMap((l) => l.selfCheck.map((q) => ({ lesson: l.id, ...q })))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stageId, seed],
  );
  if (!title) return <EmptyState title={T("Stage not found", "Stage nahi mila")} />;
  const pass = stage?.stageCheck?.passMark ?? DEFAULT_PASS_MARK;
  const done = qs.length > 0 && Object.keys(answers).length === qs.length;
  const correct = qs.filter((q, i) => answers[i] === q.answer).length;
  const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
  const revisit = [...new Set(qs.filter((q, i) => answers[i] !== undefined && answers[i] !== q.answer).map((q) => q.lesson))];
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Stage check practice", "Stage check ki mashq")}</h1>
        {practice && <Link href={practice.href}>Stage B course map</Link>}
      </header>
      <p>{title} · {T("pass mark", "pass ka nishan")} {pass}%</p>
      {qs.length === 0 && (
        <EmptyState title={T("No self-check questions yet", "Abhi koi self-check sawal nahi")}>
          <p className="caption">{T("Write 2–3 questions per lesson (content/lessons/…). They are collected here and shuffled.", "Har lesson ke liye 2–3 sawal likhein (content/lessons/…). Wo yahan jama aur shuffle hote hain.")} TODO(content): selfCheck</p>
          <Link className="btn" href="/lessons">{T("Course map", "Course ka naqsha")}</Link>
        </EmptyState>
      )}
      {qs.map((q, i) => (
        <div className="card" key={i}>
          <p><b>{i + 1}. {q.question}</b> <span className="caption">({q.lesson})</span></p>
          <div role="radiogroup" aria-label={q.question}>
            {q.options.map((o, j) => (
              <button key={j} type="button" role="radio" aria-checked={answers[i] === j} disabled={answers[i] !== undefined}
                className={`qopt ${answers[i] === undefined ? "" : j === q.answer ? "right" : j === answers[i] ? "wrong" : ""}`} onClick={() => setAnswers({ ...answers, [i]: j })}>
                <Kbd>{j + 1}</Kbd><span style={{ flex: 1 }}>{o}</span>
              </button>
            ))}
          </div>
          {answers[i] !== undefined && <Callout kind={answers[i] === q.answer ? "ok" : "err"}>{q.why}</Callout>}
        </div>
      ))}
      {done && (
        <Callout kind={pct >= pass ? "ok" : "warn"}>
          <b>{correct} / {qs.length} ({pct}%)</b> — {pct >= pass ? T("Passed", "Pass") : T("Not yet", "Abhi nahi")}
          {revisit.length > 0 && <p>{T("Revisit:", "Dobara dekhein:")} {revisit.map((id) => <Link key={id} href={practice ? `${practice.href}/${id.toLowerCase()}` : `/lessons/${id}`} style={{ marginRight: 8 }}>{id}</Link>)}</p>}
        </Callout>
      )}
      {qs.length > 0 && <Button onClick={() => { setAnswers({}); setSeed(seed + 1); }}><Icon name="reset" /> {T("Shuffle and restart", "Shuffle karke dobara shuru karein")}</Button>}
    </div>
  );
}
