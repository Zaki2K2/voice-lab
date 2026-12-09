"use client";
import Link from "next/link";
import { Badge, Icon, Tooltip } from "@/components/ds";
import type { Lesson } from "@/content/schema";
import { STATES, countDone, type Progress4 } from "@/features/progress/rules";
import { useT } from "@/lib/state";

export function useStateLabels() {
  const T = useT();
  return {
    watched: T("Watched", "Dekh liya"),
    understood: T("Understood", "Samajh aaya"),
    labDone: T("Lab done", "Lab mukammal"),
    checkPassed: T("Check passed", "Check pass"),
  };
}

/** Four-step mini progress bar: watched → understood → lab done → check passed */
export function StateBar({ p }: { p: Progress4 }) {
  const labels = useStateLabels();
  const T = useT();
  return (
    <span className="p4" role="img" aria-label={`${countDone(p)} / 4: ` + STATES.map((k) => `${labels[k]} ${p[k] ? T("yes", "haan") : T("no", "nahi")}`).join(", ")}>
      {STATES.map((k) => <i key={k} className={p[k] ? "on" : ""} title={labels[k]} />)}
    </span>
  );
}

export function SourceBadge({ lesson }: { lesson: Lesson }) {
  return lesson.source === "voltek"
    ? <Badge kind="accent">Voltek</Badge>
    : <Badge icon="play">YouTube{lesson.channel ? ` · ${lesson.channel}` : ""}</Badge>;
}

/** Friendly empty field: nothing is invented, the owner is told where to write it. */
export function Empty({ what }: { what: string }) {
  const T = useT();
  return (
    <p className="caption empty-field">
      <Icon name="info" /> {T("Not written yet:", "Abhi likha nahi gaya:")} {what}. {T("Add it in", "Is mein likhein:")} <code>content/lessons/</code> — <code>docs/HOW_TO_ADD_A_LESSON.md</code>
    </p>
  );
}

export function LessonLink({ lesson }: { lesson: Lesson }) {
  return <Link href={`/lessons/${lesson.id}`}>{lesson.id} {lesson.title}</Link>;
}

export function Chip({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

export { Tooltip };

export function download(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
