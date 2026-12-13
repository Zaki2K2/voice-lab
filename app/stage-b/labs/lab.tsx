"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { StageBLesson } from "@/content/stage-b";
import { Button } from "@/components/ds";
import { WorkbookStatus } from "@/features/workbook/navigation";
import { EMPTY_PROGRESS, type WorkbookProgress } from "@/features/workbook/progress";
import { WorkbookRunner } from "@/features/workbook/runner";
import { useSticky } from "@/lib/state";
import styles from "../stage-b.module.css";

export function StageBLab({ lesson }: { lesson: StageBLesson }) {
  const { id, title, goal, practice, expected, performance, code } = lesson;
  const [progress, setProgress] = useSticky<WorkbookProgress>(`workbook_${id}`, EMPTY_PROGRESS);

  useEffect(() => {
    if (!progress.started) setProgress({ ...progress, started: true });
  }, [progress, setProgress]);

  return (
    <>
      <Link href="/stage-b/labs" className="workbook-back">← All Stage B labs</Link>
      <header className="workbook-header">
        <span className="workbook-kicker">Lab {id.toUpperCase()}</span>
        <h1>{title}</h1>
        <p>Python · Browser runner</p>
        <WorkbookStatus code={id} />
      </header>
      <div className="workbook-layout">
        <div className="workbook-reading">
      <section className="card">
        <h2>Lab card</h2>
        <p>{goal}</p>
      </section>
      <section className="card">
        <h2>Steps to implement</h2>
        <ol className="workbook-steps">
          {["Run the starter code and compare it with the expected output.", practice, performance].map((step, index) => (
            <li key={step}>
              <label>
                <input type="checkbox" checked={progress.steps.includes(index)} onChange={(event) => {
                  const steps = event.target.checked ? [...progress.steps, index] : progress.steps.filter((item) => item !== index);
                  setProgress({ ...progress, steps });
                }} />
                <span>{step}</span>
              </label>
            </li>
          ))}
        </ol>
      </section>
        </div>
        <div className="workbook-practice">
      <section className="card workbook-editor-card">
        <h2>Code · Run it</h2>
        <WorkbookRunner code={id} scripts={[{ filename: `${id}.py`, code }]} browserOnly
          onSuccess={() => setProgress({ ...progress, started: true, ran: true })} />
      </section>
      <section className="card">
        <h2>Output</h2>
        <details className={styles.details}>
          <summary>Expected starter output</summary>
          <pre className="workbook-console">{expected}</pre>
        </details>
      </section>
        </div>
      </div>
      <footer className="card workbook-footer">
        <Button kind="primary" aria-pressed={progress.done} onClick={() => setProgress({ ...progress, done: !progress.done })}>
          {progress.done ? "Lab done" : "Mark lab done"}
        </Button>
        {progress.ran && <span>Code ran successfully</span>}
      </footer>
    </>
  );
}
