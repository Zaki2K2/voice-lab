"use client";
import Link from "next/link";
import { useState } from "react";
import { Badge, Callout, Icon, Progress } from "@/components/ds";
import { LESSON_BY_ID, STAGES, isMain, lessonsOf } from "@/content";
import { isFinished } from "@/features/progress/rules";
import { useT } from "@/lib/state";
import { useAllProgress } from "./data";
import { SourceBadge, StateBar } from "./parts";

type Filter = "all" | "main" | "open";

export function CourseMap() {
  const T = useT();
  const prog = useAllProgress();
  const [filter, setFilter] = useState<Filter>("all");
  const FILTERS: [Filter, string][] = [["all", T("All", "Sab")], ["main", T("Main lessons only", "Sirf main lessons")], ["open", T("Not finished", "Mukammal nahi")]];
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Course map", "Course ka naqsha")}</h1>
        <p>{T("Your companion for the Voltek course: goal, notes, widget, lab, check and review for every video.", "Voltek course ka saathi: har video ke liye maqsad, notes, widget, lab, check aur review.")}</p>
        <p><Link href="/stage-b">{T("Stage B lessons and labs", "Stage B ke sabaq aur labs")}</Link></p>
        <div role="group" aria-label={T("Filter", "Filter")} style={{ display: "flex", flexWrap: "wrap" }}>
          {FILTERS.map(([k, label]) => <button key={k} type="button" className={`btn ${filter === k ? "primary" : ""}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}
        </div>
      </header>
      {STAGES.map((s) => {
        const all = lessonsOf(s.id);
        const mains = all.filter(isMain);
        const done = mains.filter((l) => isFinished(prog[l.id], l)).length;
        const total = s.totalItems ?? mains.length;
        const shown = all.filter((l) => (filter === "main" ? isMain(l) : filter === "open" ? !isFinished(prog[l.id], l) : true));
        return (
          <section className="card course-stage" key={s.id} aria-labelledby={`st-${s.id}`}>
            <h2 id={`st-${s.id}`}>{s.title}</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Badge kind="accent">{done} / {total}</Badge>
              <div style={{ width: 160 }}><Progress value={done} max={total} label={`${s.title}: ${done} / ${total}`} /></div>
              {s.stageCheck && (
                <Link className="btn" href={`/stage-check/${s.id}`}>
                  <Icon name="target" /> {T("Stage check practice", "Stage check ki mashq")} ({s.stageCheck.questions} {T("questions", "sawal")}, {s.stageCheck.passMark}%)
                </Link>
              )}
            </div>
            <ul className="maplist">
              {shown.map((l) => {
                const fin = isFinished(prog[l.id], l);
                return (
                  <li key={l.id} className={l.source === "youtube" ? "extra" : ""}>
                    <Link href={`/lessons/${l.id}`} className="maprow">
                      <span className="mono id">{l.source === "youtube" ? "▷" : l.id}</span>
                      <span className="ttl">
                        {l.title}
                        {l.supports && <span className="caption"> · {T("supports", "madad karta hai")} {l.supports.join(", ")}</span>}
                        {l.source === "youtube" && <span className="caption"> · {T("optional", "ikhtiyari")}</span>}
                      </span>
                      <span className="caption mono">{l.duration ?? ""}</span>
                      <SourceBadge lesson={l} />
                      <StateBar p={prog[l.id]} />
                      {fin ? <Badge kind="ok" icon="check">{T("Done", "Mukammal")}</Badge> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {s.totalItems && s.totalItems > all.filter(isMain).length && (
              <Callout kind="info" icon="list">
                <b>{T("Upcoming lessons", "Aane wale lessons")}</b>: {T("The course lists", "Course mein")} {s.totalItems} {T("items for this stage; the rest are not entered yet.", "items hain; baqi abhi darj nahi hue.")} <code>TODO(content): items 18–28</code>
              </Callout>
            )}
          </section>
        );
      })}
      <p className="caption">{T("Lesson titles were read from a course screenshot. Verify them against the course.", "Lesson ke naam course ke screenshot se parhe gaye hain. Course se mila lein.")} ({LESSON_BY_ID.size})</p>
    </div>
  );
}
