"use client";
import Link from "next/link";
import { useState } from "react";
import { Button, Icon } from "@/components/ds";
import { LESSONS, STAGES, lessonsOf } from "@/content";
import { useT } from "@/lib/state";
import { Chip, LessonLink } from "./parts";
import { Tex } from "./Tex";

function Box({ q, setQ }: { q: string; setQ: (s: string) => void }) {
  const T = useT();
  return <input type="search" className="noprint" aria-label={T("Search", "Talash karein")} placeholder={T("Search", "Talash karein")} value={q} onChange={(e) => setQ(e.target.value)} />;
}

export function NumbersSheet() {
  const T = useT();
  const [q, setQ] = useState("");
  const f = q.trim().toLowerCase();
  let any = false;
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Key numbers", "Ahem numbers")}</h1>
        <Box q={q} setQ={setQ} /> <Button className="noprint" onClick={() => window.print()}><Icon name="list" /> {T("Print", "Print karein")}</Button>
      </header>
      {STAGES.map((s) => {
        const rows = lessonsOf(s.id).flatMap((l) => l.keyNumbers.map((k) => ({ l, k }))).filter(({ l, k }) => !f || `${l.id} ${l.title} ${k.value} ${k.meaning}`.toLowerCase().includes(f));
        if (!rows.length) return null;
        any = true;
        return (
          <section className="card" key={s.id}>
            <h2 id={`numbers-${s.id}`}>{s.title}</h2>
            <div className="table-wrap" role="region" aria-labelledby={`numbers-${s.id}`} tabIndex={0}><table><thead><tr><th scope="col">{T("Number", "Number")}</th><th scope="col">{T("Meaning", "Matlab")}</th><th scope="col">{T("Lesson", "Lesson")}</th></tr></thead>
              <tbody>{rows.map(({ l, k }, i) => <tr key={i}><td><Chip>{k.value}</Chip></td><td>{k.meaning}</td><td><LessonLink lesson={l} /></td></tr>)}</tbody></table></div>
          </section>
        );
      })}
      {!any && <p className="caption">{T("Nothing here yet. Key numbers come from each lesson's content file.", "Abhi kuch nahi. Ahem numbers har lesson ki content file se aate hain.")} <Link href="/lessons">{T("Course map", "Course ka naqsha")}</Link></p>}
    </div>
  );
}

export function FormulaSheet() {
  const T = useT();
  const [q, setQ] = useState("");
  const f = q.trim().toLowerCase();
  const rows = LESSONS.flatMap((l) => l.formulas.map((x) => ({ l, x }))).filter(({ l, x }) => !f || `${l.id} ${l.title} ${x.label} ${x.tex}`.toLowerCase().includes(f));
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Formula sheet", "Formulon ki list")}</h1>
        <Box q={q} setQ={setQ} /> <Button className="noprint" onClick={() => window.print()}><Icon name="list" /> {T("Print", "Print karein")}</Button>
      </header>
      {rows.length === 0 && <p className="caption">{T("No formulas yet. Formulas come from each lesson's content file.", "Abhi koi formula nahi. Formule har lesson ki content file se aate hain.")}</p>}
      <div className="bento-grid">
        {rows.map(({ l, x }, i) => (
          <div className="card" key={i}>
            <p className="caption">{x.label} — <LessonLink lesson={l} /></p>
            <Tex tex={x.tex} block />
          </div>
        ))}
      </div>
    </div>
  );
}
