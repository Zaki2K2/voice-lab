"use client";
import { Button, Callout, EmptyState, Icon, Kbd } from "@/components/ds";
import type { Lesson } from "@/content/schema";
import { checkScore } from "@/features/progress/rules";
import { useT } from "@/lib/state";
import { Empty } from "./parts";

export function LessonQuiz({ questions, answers, saveAnswers }: { questions: Lesson["selfCheck"]; answers: (number | null)[]; saveAnswers: (answers: (number | null)[]) => void }) {
  const score = checkScore({ selfCheck: questions }, answers);
  const T = useT();
  if (!questions.length) {
    return <EmptyState title={T("Write 2–3 questions for this lesson", "Is lesson ke liye 2–3 sawal likhein")}><Empty what="selfCheck" /></EmptyState>;
  }
  return (
    <div>
      {questions.map((q, i) => {
        const a = answers[i] ?? null;
        return (
          <div className="card" key={i}>
            <p><b>{i + 1}. {q.question}</b></p>
            <div role="radiogroup" aria-label={q.question}>
              {q.options.map((o, j) => (
                <button key={j} type="button" role="radio" aria-checked={a === j} disabled={a !== null}
                  className={`qopt ${a === null ? "" : j === q.answer ? "right" : j === a ? "wrong" : ""}`}
                  onClick={() => { const n = questions.map((_, k) => answers[k] ?? null); n[i] = j; saveAnswers(n); }}>
                  <Kbd>{j + 1}</Kbd><span style={{ flex: 1 }}>{o}</span>
                  {a !== null && j === q.answer && <Icon name="check" label={T("Correct", "Sahi")} />}
                </button>
              ))}
            </div>
            {a !== null && <Callout kind={a === q.answer ? "ok" : "err"}>{a === q.answer ? T("Correct. ", "Sahi. ") : T("Not quite. ", "Theek nahi. ")}{q.why}</Callout>}
          </div>
        );
      })}
      <p role="status"><b>{score.correct} / {score.total}</b> ({score.percent}%)</p>
      <Button onClick={() => saveAnswers([])}><Icon name="reset" /> {T("Try again", "Dobara koshish karein")}</Button>
    </div>
  );
}
