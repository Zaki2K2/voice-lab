"use client";
import { useRef, useState } from "react";
import { Button, Icon, EmptyState } from "@/components/ds";
import { TERMS } from "@/lab/glossary";
import { Tex } from "@/features/course/Tex";
import { download } from "@/features/course/parts";
import { useStore, useT } from "@/lib/state";
import { dueCount, isDue, nextDays, parseCards } from "./schedule";
import { useReview } from "./useReview";

export function ReviewPage() {
  const T = useT();
  const { toast } = useStore();
  const r = useReview();
  const [shown, setShown] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const now = Date.now();
  const due = r.cards.filter((c) => isDue(c, now));
  const card = due[0];
  const isFormula = card?.id.startsWith("formula:");
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Review", "Review")}</h1>
        <p>{dueCount(r.cards, now)} {T("due today", "aaj due")} · {r.cards.length} {T("cards", "cards")}</p>
      </header>
      {card ? (
        <div className="card flashcard" role="group" aria-label={T("Flashcard", "Flashcard")}>
          <div>
            <p className="caption">{card.from}</p>
            <p><b>{card.front}</b></p>
            {shown ? <p>{isFormula ? <Tex tex={card.back} block /> : card.back}</p> : <Button kind="primary" onClick={() => setShown(true)}>{T("Show answer", "Jawab dikhayein")}</Button>}
            {shown && (
              <div>
                <Button onClick={() => { r.answer(card.id, "again"); setShown(false); }}>{T("Again", "Dobara")} (1 {T("day", "din")})</Button>
                <Button kind="primary" onClick={() => { r.answer(card.id, "good"); setShown(false); }}>{T("Good", "Theek")} ({nextDays(card)} {T("days", "din")})</Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <EmptyState title={r.cards.length ? T("Nothing due today", "Aaj kuch due nahi") : T("No cards yet", "Abhi koi card nahi")}>
          <p className="caption">{T("Add formulas and key numbers from a lesson page, or glossary terms below.", "Lesson page se formule aur ahem numbers, ya neeche se glossary terms shamil karein.")}</p>
        </EmptyState>
      )}
      <div className="bento-grid bento-grid-asymmetric">
        <section className="card">
          <h2>{T("Add glossary terms", "Glossary terms shamil karein")}</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {TERMS.map(([name, en, , ex]) => (
              <Button key={name} disabled={r.has("term:" + name)} onClick={() => r.add({ id: "term:" + name, front: name, back: `${en} (${ex})`, from: "glossary" }, T("Added to review", "Review mein shamil"))}>{name}</Button>
            ))}
          </div>
        </section>
        <section className="card bento-feature">
          <h2>{T("Backup", "Backup")}</h2>
          <Button onClick={() => download("voice-lab-review.json", JSON.stringify(r.cards, null, 2))}>{T("Export JSON", "JSON export karein")}</Button>
          <Button onClick={() => file.current?.click()}><Icon name="upload" /> {T("Import JSON", "JSON import karein")}</Button>
          <input ref={file} type="file" accept="application/json" hidden aria-label={T("Import JSON", "JSON import karein")} onChange={async (e) => {
            try { r.setCards(parseCards(await e.target.files![0].text())); toast(T("Imported", "Import ho gaya")); } catch (err) { toast((err as Error).message); }
          }} />
        </section>
      </div>
    </div>
  );
}
