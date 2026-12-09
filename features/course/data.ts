"use client";
import { useMemo } from "react";
import { LESSON_BY_ID, STAGES, stageOf } from "@/content";
import type { Lesson } from "@/content/schema";
import { EMPTY_PROGRESS, blocker, checkScore, reconcile, toggle, type Ctx, type Progress4, type StateKey } from "@/features/progress/rules";
import { useSticky, useStore } from "@/lib/state";

/** All the per-lesson data the owner types in the browser, kept in the progress store. */
export function useLessonData(lesson: Lesson) {
  const [p, setP] = useSticky<Progress4>("p4_" + lesson.id, EMPTY_PROGRESS);
  const [notes, setNotes] = useSticky<Record<number, string>>("notes_" + lesson.id, {});
  const [answers, setAnswers] = useSticky<(number | null)[]>("sc_" + lesson.id, []);
  const [questions, setQuestions] = useSticky<string[]>("questions_" + lesson.id, []);
  const ctx: Ctx = { lesson, notes, answers, stageCheck: stageOf(lesson).stageCheck };
  const score = checkScore(lesson, answers);
  const view = reconcile(p, ctx); // what is shown: a state that lost its requirement is not shown as done
  return {
    p: view, notes, answers, questions, score, ctx,
    tick: (k: StateKey) => setP(toggle(view, k, ctx)),
    blocked: (k: StateKey) => blocker(k, ctx),
    setNote: (i: number, text: string) => setNotes({ ...notes, [i]: text }),
    setAnswers, setQuestions,
    saveAnswers: (a: (number | null)[]) => { setAnswers(a); },
  };
}

/** Progress of any lesson, for lists */
export function useAllProgress() {
  const { vals } = useStore();
  return useMemo(() => {
    const out: Record<string, Progress4> = {};
    for (const l of LESSON_BY_ID.values()) {
      const raw = (vals["p4_" + l.id] as Progress4 | undefined) ?? EMPTY_PROGRESS;
      out[l.id] = reconcile(raw, { lesson: l, notes: vals["notes_" + l.id] as Record<number, string> | undefined, answers: vals["sc_" + l.id] as (number | null)[] | undefined, stageCheck: stageOf(l).stageCheck });
    }
    return out;
  }, [vals]);
}

export { STAGES };
