"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Dialog } from "@/components/ds";
import { LESSONS } from "@/content";
import { STAGE_B } from "@/content/stage-b";
import { TERMS } from "@/lab/glossary";
import { useStore, useT } from "@/lib/state";
import { search, type SearchItem } from "./search";

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const T = useT();
  const { vals } = useStore();
  const [q, setQ] = useState("");
  const corpus = useMemo(() => {
    const items: SearchItem[] = [];
    for (const lesson of STAGE_B) {
      items.push({ kind: "lesson", title: `${lesson.id.toUpperCase()} ${lesson.title}`, text: `Stage B ${lesson.theory.join(" ")}`, href: `/stage-b/${lesson.id}` });
    }
    for (const l of LESSONS) {
      items.push({ kind: "lesson", title: `${l.id} ${l.title}`, text: `${l.teaches ?? ""} ${l.youCan ?? ""}`, href: `/lessons/${l.id}` });
      l.formulas.forEach((f) => items.push({ kind: "formula", title: f.label, text: f.tex, href: `/lessons/${l.id}`, lesson: l.id }));
      l.keyNumbers.forEach((k) => items.push({ kind: "number", title: k.value, text: k.meaning, href: `/lessons/${l.id}`, lesson: l.id }));
      const notes = vals["notes_" + l.id] as Record<number, string> | undefined;
      l.chapters.forEach((c, i) => { const n = notes?.[i] ?? c.myNotes; if (n) items.push({ kind: "note", title: `${l.id} ${c.time ? c.time + " " : ""}${c.title}`, text: n, href: `/lessons/${l.id}`, lesson: l.id }); });
      ((vals["questions_" + l.id] as string[] | undefined) ?? []).forEach((x) => items.push({ kind: "question", title: `${l.id}: ${x.slice(0, 60)}`, text: x, href: `/lessons/${l.id}`, lesson: l.id }));
    }
    for (const [name, en, ur] of TERMS) items.push({ kind: "term", title: name, text: `${en} ${ur}`, href: "/glossary" });
    return items;
  }, [vals]);
  const hits = search(q, corpus);
  return (
    <Dialog open={open} onClose={onClose} title={T("Search", "Talash")}>
      <div className="palette">
        <input type="search" aria-label={T("Search", "Talash")} placeholder={T("Lessons, terms, formulas, numbers, my notes…", "Lessons, terms, formule, numbers, mere notes…")} value={q} onChange={(e) => setQ(e.target.value)} autoFocus style={{ width: "100%", maxWidth: "none" }} />
        <ul>
          {hits.map((h, i) => (
            <li key={i}><Link href={h.href} onClick={onClose}><b>{h.title}</b><span className="caption">{h.kind}{h.text ? " · " + h.text.slice(0, 80) : ""}</span></Link></li>
          ))}
        </ul>
        {q.trim() && hits.length === 0 && <p className="caption">{T("Nothing found.", "Kuch nahi mila.")}</p>}
      </div>
    </Dialog>
  );
}
