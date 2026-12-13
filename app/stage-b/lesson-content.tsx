"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Lesson, type Step } from "@/components/Lesson";
import type { StageBLesson } from "@/content/stage-b";
import { WorkbookStatus } from "@/features/workbook/navigation";
import { EMPTY_PROGRESS, type WorkbookProgress } from "@/features/workbook/progress";
import { useSticky } from "@/lib/state";
import styles from "./stage-b.module.css";

function Notes({ code }: { code: string }) {
  const [notes, setNotes] = useSticky(`notes_${code}`, "");
  return <div className="card">
    <label htmlFor="lesson-notes">My notes</label>
    <textarea id="lesson-notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
  </div>;
}

function Performance({ lesson }: { lesson: Omit<StageBLesson, "code"> }) {
  const [lab, setLab] = useSticky<WorkbookProgress>(`workbook_${lesson.id}`, EMPTY_PROGRESS);
  return <div className="card">
    <p>{lesson.performance}</p>
    <label>
      <input type="checkbox" checked={lab.steps.includes(2)} onChange={(event) => {
        const steps = event.target.checked ? [...lab.steps, 2] : lab.steps.filter((step) => step !== 2);
        setLab({ ...lab, steps });
      }} />
      {" "}My lab output meets the performance check
    </label>
    <details className={styles.details}>
      <summary>Try it on a test call</summary>
      <p>{lesson.fieldwork}</p>
    </details>
  </div>;
}

export function StageBLessonContent({ lesson, next }: { lesson: Omit<StageBLesson, "code">; next?: { id: string; title: string } }) {
  const code = lesson.id.toUpperCase();
  const steps = useMemo<Step[]>(() => [
    { title: ["Goal and key terms", "Maqsad aur ahem alfaaz"], Comp: () => <div className="card">
      <p>{lesson.goal}</p>
      <dl className={styles.terms}>{lesson.terms.map(([term, definition]) =>
        <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>
      )}</dl>
    </div> },
    { title: ["How it works", "Ye kaise kaam karta hai"], Comp: () => <div className="card">
      {lesson.theory.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div> },
    { title: ["Lesson notes", "Sabaq ke notes"], Comp: () => <Notes code={code} /> },
    { title: ["Lab", "Lab"], Comp: () => <div className="card">
      <p>{lesson.practice}</p>
      <div className={styles.actions}>
        <Link className="btn primary" href={`/stage-b/labs/${lesson.id}`}>Open {code} lab</Link>
        <WorkbookStatus code={lesson.id} />
      </div>
    </div> },
    { title: ["Performance check", "Performance check"], anchor: "performance", Comp: () => <Performance lesson={lesson} /> },
  ], [lesson, code]);
  const quiz = useMemo(() => lesson.quiz.map(({ question, options, answer, why }) => ({
    q: [question, question] as const,
    opts: options.map((option) => [option, option] as const),
    right: answer,
    why: [why, why] as const,
  })), [lesson.quiz]);
  const remember = useMemo(() => lesson.terms.map(([term, definition]) => {
    const point = `${term}: ${definition}`;
    return [point, point] as const;
  }), [lesson.terms]);
  const title = `${code} ${lesson.title}`;

  return <Lesson lab={code} title={[title, title]} steps={steps} remember={remember} quiz={quiz}
    answerKey={`sc_${code}`} course={{ href: "/stage-b", title: "Stage B" }}
    next={next
      ? { href: `/stage-b/${next.id}`, title: `Next lesson: ${next.id.toUpperCase()} ${next.title}` }
      : { href: "/stage-check/B", title: "Stage B check practice" }} />;
}
