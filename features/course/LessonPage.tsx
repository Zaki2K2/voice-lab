"use client";
import Link from "next/link";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Badge, Button, Callout, EmptyState, Icon, Kbd } from "@/components/ds";
import { Rich } from "@/components/ui";
import { LESSON_BY_ID, stageOf } from "@/content";
import type { Lesson } from "@/content/schema";
import { STATES } from "@/features/progress/rules";
import { useReview } from "@/features/review/useReview";
import { useT } from "@/lib/state";
import { useLessonData } from "./data";
import { Chip, Empty, SourceBadge, StateBar, download, useStateLabels } from "./parts";
import { Tex } from "./Tex";

const DbfsMeter = dynamic(() => import("./DbfsMeter").then((m) => m.DbfsMeter), { loading: () => <p className="caption">…</p> });

function Section({ id, title, icon, children }: { id: string; title: string; icon: Parameters<typeof Icon>[0]["name"]; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 32 }}>
      <h2 id={id} style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon name={icon} /> {title}</h2>
      {children}
    </section>
  );
}

function SelfCheck({ lesson, d }: { lesson: Lesson; d: ReturnType<typeof useLessonData> }) {
  const T = useT();
  if (!lesson.selfCheck.length) {
    return <EmptyState title={T("Write 2–3 questions for this lesson", "Is lesson ke liye 2–3 sawal likhein")}><Empty what="selfCheck" /></EmptyState>;
  }
  return (
    <div>
      {lesson.selfCheck.map((q, i) => {
        const a = d.answers[i] ?? null;
        return (
          <div className="card" key={i}>
            <p><b>{i + 1}. {q.question}</b></p>
            <div role="radiogroup" aria-label={q.question}>
              {q.options.map((o, j) => (
                <button key={j} type="button" role="radio" aria-checked={a === j} disabled={a !== null}
                  className={`qopt ${a === null ? "" : j === q.answer ? "right" : j === a ? "wrong" : ""}`}
                  onClick={() => { const n = lesson.selfCheck.map((_, k) => d.answers[k] ?? null); n[i] = j; d.saveAnswers(n); }}>
                  <Kbd>{j + 1}</Kbd><span style={{ flex: 1 }}>{o}</span>
                  {a !== null && j === q.answer && <Icon name="check" label={T("Correct", "Sahi")} />}
                </button>
              ))}
            </div>
            {a !== null && <Callout kind={a === q.answer ? "ok" : "err"}>{a === q.answer ? T("Correct. ", "Sahi. ") : T("Not quite. ", "Theek nahi. ")}{q.why}</Callout>}
          </div>
        );
      })}
      <p><b>{d.score.correct} / {d.score.total}</b> ({d.score.percent}%)</p>
      <Button onClick={() => d.saveAnswers([])}><Icon name="reset" /> {T("Try again", "Dobara koshish karein")}</Button>
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const T = useT();
  const lesson = LESSON_BY_ID.get(id);
  if (!lesson) return <EmptyState title={T("Lesson not found", "Lesson nahi mila")}><Link href="/lessons">{T("Back to the course map", "Course ke naqshe par wapas")}</Link></EmptyState>;
  return <Inner lesson={lesson} />;
}

function Inner({ lesson }: { lesson: Lesson }) {
  const T = useT();
  const d = useLessonData(lesson);
  const labels = useStateLabels();
  const review = useReview();
  const stage = stageOf(lesson);
  const [q, setQ] = useState("");
  const reasons = { "needs-notes": T("Write chapter notes first", "Pehle chapter notes likhein"), "needs-check": T("Pass the self-check first", "Pehle self-check pass karein") };

  const exportNotes = (kind: "json" | "md") => {
    const rows = lesson.chapters.map((c, i) => ({ time: c.time, title: c.title, myNotes: d.notes[i] ?? c.myNotes ?? "" }));
    if (kind === "json") download(`${lesson.id}-notes.json`, JSON.stringify(rows, null, 2));
    else download(`${lesson.id}-notes.md`, `# ${lesson.id} ${lesson.title}\n\n` + rows.map((r) => `## ${r.time ? r.time + " " : ""}${r.title}\n\n${r.myNotes}\n`).join("\n"), "text/markdown");
  };

  return (
    <div>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/lessons">{T("Course map", "Course ka naqsha")}</Link><span aria-hidden="true">/</span><span className="cur" aria-current="page">{lesson.id}</span></nav>
      <header>
        <p className="caption">{stage.title}</p>
        <h1><span className="mono">{lesson.id}</span> {lesson.title}</h1>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <SourceBadge lesson={lesson} />
          {lesson.duration ? <Badge icon="play">{lesson.duration}</Badge> : <span className="caption">TODO(content): duration</span>}
          {lesson.courseUrl && <a className="btn primary" href={lesson.courseUrl} target="_blank" rel="noreferrer">{T("Open in course", "Course mein kholein")} <Icon name="next" /></a>}
          {lesson.supports && <Badge>{T("supports", "madad karta hai")} {lesson.supports.join(", ")}</Badge>}
        </div>
      </header>

      <div className="stategrid" role="group" aria-label={T("Your progress on this lesson", "Is lesson par aap ki progress")}>
        {STATES.map((k) => {
          const b = d.blocked(k);
          return (
            <label key={k} className={d.p[k] ? "on" : ""} title={b ? reasons[b] : undefined}>
              <input type="checkbox" checked={d.p[k]} disabled={!d.p[k] && !!b} aria-describedby={b ? `why-${k}` : undefined} onChange={() => d.tick(k)} />
              <span>{labels[k]}{b && !d.p[k] && <span className="caption" id={`why-${k}`} style={{ display: "block" }}>{reasons[b]}</span>}</span>
            </label>
          );
        })}
      </div>
      <StateBar p={d.p} />

      <Section id="goal" title={T("Your goal", "Aap ka maqsad")} icon="target">
        {lesson.youCan ? <div className="card goal"><p className="caption" style={{ margin: 0 }}>{T("After this video you can…", "Is video ke baad aap kar sakte hain…")}</p><p style={{ margin: 0 }}><Rich text={lesson.youCan} /></p></div> : <Empty what="youCan" />}
      </Section>

      <Section id="before" title={T("Before you watch", "Dekhne se pehle")} icon="book">
        <h3>{T("What it teaches", "Ye kya sikhata hai")}</h3>
        {lesson.teaches ? <p><Rich text={lesson.teaches} /></p> : <Empty what="teaches" />}
        {lesson.keyNumbers.length > 0 && <div aria-label={T("Key numbers", "Ahem numbers")}>{lesson.keyNumbers.map((k) => <Chip key={k.value}>{k.value} <small>{k.meaning}</small></Chip>)}</div>}
      </Section>

      <Section id="map" title={T("System map", "System ka naqsha")} icon="list">
        {(LESSON_BY_ID.get("A01")?.hops?.length ?? 0) > 0 ? (
          <ol className="flow">{LESSON_BY_ID.get("A01")!.hops!.map((h) => <li key={h}>{h}</li>)}</ol>
        ) : <p className="caption">TODO(content): {T("enter the ten hops and seven formats of the A01 system map in content/lessons/A01.ts — this strip will highlight this lesson's hop.", "A01 ke system map ke das hops aur saat formats content/lessons/A01.ts mein likhein.")}</p>}
      </Section>

      <Section id="chapters" title={T("Chapter notes", "Chapter notes")} icon="list">
        {lesson.chapters.length === 0 && <Empty what="chapters" />}
        {lesson.chapters.map((c, i) => (
          <div className="card chapter" key={i}>
            {c.time ? <span className="mono"><b>{c.time}</b></span> : <span className="mono"><b>{i + 1}</b></span>}
            <div>
              <h3 style={{ marginTop: 0 }}>{c.title}</h3>
              <label className="caption" htmlFor={`n-${i}`}>{T("My notes", "Mere notes")}</label>
              <textarea id={`n-${i}`} placeholder={T("Add your notes", "Apne notes likhein")} value={d.notes[i] ?? c.myNotes ?? ""} onChange={(e) => d.setNote(i, e.target.value)} />
              {c.formula && <p><Tex tex={c.formula} block /></p>}
              {c.figure && <p className="caption">{c.figure}</p>}
            </div>
          </div>
        ))}
        {lesson.chapters.length > 0 && (
          <div className="noprint">
            <Button onClick={() => exportNotes("json")}>{T("Export notes as JSON", "Notes JSON mein export karein")}</Button>
            <Button onClick={() => exportNotes("md")}>{T("Export notes as Markdown", "Notes Markdown mein export karein")}</Button>
          </div>
        )}
      </Section>

      <Section id="try" title={T("Try it", "Aazmayein")} icon="play">
        {lesson.widget === "dbfs-meter" && <DbfsMeter lesson={lesson} />}
        {lesson.interactiveRoute && <p><Link className="btn" href={lesson.interactiveRoute}>{T("Open the interactive lesson", "Interactive lesson kholein")} <Icon name="next" /></Link></p>}
        {!lesson.widget && !lesson.interactiveRoute && <p className="caption">{T("No interactive widget for this lesson yet.", "Is lesson ke liye abhi koi interactive widget nahi.")}</p>}
      </Section>

      <Section id="lab" title="Lab" icon="mic">
        {lesson.lab ? <p>{lesson.lab}</p> : <Empty what="lab" />}
        {lesson.labFolder && <p className="caption">{T("Lab folder in the project:", "Project mein lab folder:")} <code>{lesson.labFolder}/</code></p>}
        <p className="caption">{T("No lab results are saved here yet.", "Yahan abhi lab ke nateeje mehfooz nahi.")}</p>
      </Section>

      <Section id="check" title={T("Check yourself", "Khud ko parkhein")} icon="check">
        <SelfCheck lesson={lesson} d={d} />
      </Section>

      <Section id="remember" title={T("Remember", "Yaad rakhein")} icon="bulb">
        {lesson.formulas.length === 0 && lesson.keyNumbers.length === 0 && <Empty what="formulas, keyNumbers" />}
        {lesson.formulas.map((f, i) => {
          const cid = `formula:${lesson.id}:${i}`;
          return (
            <div className="card" key={cid}>
              <p className="caption">{f.label}</p>
              <Tex tex={f.tex} block />
              <Button disabled={review.has(cid)} onClick={() => review.add({ id: cid, front: `${lesson.id} · ${f.label}`, back: f.tex, from: lesson.id }, T("Added to review", "Review mein shamil"))}>
                <Icon name="spark" /> {review.has(cid) ? T("In review", "Review mein hai") : T("Add to review", "Review mein shamil karein")}
              </Button>
            </div>
          );
        })}
        {lesson.keyNumbers.map((k, i) => {
          const cid = `number:${lesson.id}:${i}`;
          return (
            <div className="card" key={cid} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <Chip>{k.value}</Chip><span style={{ flex: 1 }}>{k.meaning}</span>
              <Button disabled={review.has(cid)} onClick={() => review.add({ id: cid, front: `${lesson.id} · ${k.meaning}`, back: k.value, from: lesson.id }, T("Added to review", "Review mein shamil"))}>
                <Icon name="spark" /> {review.has(cid) ? T("In review", "Review mein hai") : T("Add to review", "Review mein shamil karein")}
              </Button>
            </div>
          );
        })}
      </Section>

      <Section id="questions" title={T("My questions", "Mere sawal")} icon="why">
        <div className="qlog">
          <label className="caption" htmlFor="newq">{T("Write a question for the course team", "Course team ke liye sawal likhein")}</label>
          <textarea id="newq" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button kind="primary" disabled={!q.trim()} onClick={() => { d.setQuestions([...d.questions, q.trim()]); setQ(""); }}>{T("Save question", "Sawal save karein")}</Button>
        </div>
        {d.questions.length === 0 ? <p className="caption">{T("No questions yet.", "Abhi koi sawal nahi.")}</p> : (
          <>
            <ul>{d.questions.map((x, i) => <li key={i}>{x} <button type="button" className="btn ghost" aria-label={T("Delete question", "Sawal mitayein")} onClick={() => d.setQuestions(d.questions.filter((_, j) => j !== i))}><Icon name="x" /></button></li>)}</ul>
            <Button onClick={() => download(`${lesson.id}-questions.md`, `# ${lesson.id} questions\n\n` + d.questions.map((x) => `- ${x}`).join("\n") + "\n", "text/markdown")}>{T("Export questions", "Sawal export karein")}</Button>
          </>
        )}
      </Section>
    </div>
  );
}
