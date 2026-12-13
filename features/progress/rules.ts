import type { Lesson, Stage } from "@/content/schema";

/** The four learning states of a lesson, in order. */
export const STATES = ["watched", "understood", "labDone", "checkPassed"] as const;
export type StateKey = (typeof STATES)[number];
export type Progress4 = Record<StateKey, boolean>;
export const EMPTY_PROGRESS: Progress4 = { watched: false, understood: false, labDone: false, checkPassed: false };

export type Ctx = {
  lesson: Lesson;
  /** the owner's chapter notes typed in the browser, by chapter index */
  notes: Record<number, string> | undefined;
  /** chosen option per self-check question (null = not answered) */
  answers: (number | null)[] | undefined;
  stageCheck?: Stage["stageCheck"];
};

/** True when at least one chapter has notes (from the content file or typed in the browser). */
export function hasNotes(lesson: Lesson, notes: Record<number, string> | undefined): boolean {
  return lesson.chapters.some((c, i) => ((notes?.[i] ?? c.myNotes ?? "").trim().length > 0));
}

export function checkScore(lesson: Pick<Lesson, "selfCheck">, answers: (number | null)[] | undefined) {
  const total = lesson.selfCheck.length;
  const correct = lesson.selfCheck.filter((q, i) => answers?.[i] === q.answer).length;
  const answered = lesson.selfCheck.filter((_, i) => answers?.[i] !== null && answers?.[i] !== undefined).length;
  return { total, correct, answered, percent: total ? Math.round((correct / total) * 100) : 0 };
}

/** Default pass mark when a stage has no check: the course's 80 %. */
export const DEFAULT_PASS_MARK = 80;

export function checkPassed(ctx: Ctx): boolean {
  const s = checkScore(ctx.lesson, ctx.answers);
  return s.total > 0 && s.answered === s.total && s.percent >= (ctx.stageCheck?.passMark ?? DEFAULT_PASS_MARK);
}

/** Why a state cannot be ticked right now (null = it can). */
export function blocker(key: StateKey, ctx: Ctx): "needs-notes" | "needs-check" | null {
  if (key === "understood" && !hasNotes(ctx.lesson, ctx.notes)) return "needs-notes";
  if (key === "checkPassed" && !checkPassed(ctx)) return "needs-check";
  return null;
}

/** Toggle a state by hand; "understood" needs notes and "checkPassed" needs a passing self-check. Unticking is always allowed. */
export function toggle(p: Progress4, key: StateKey, ctx: Ctx): Progress4 {
  if (!p[key] && blocker(key, ctx)) return p;
  return { ...p, [key]: !p[key] };
}

/** Keeps stored state honest after notes or answers change: a state that lost its requirement is cleared. */
export function reconcile(p: Progress4, ctx: Ctx): Progress4 {
  return {
    ...p,
    understood: p.understood && !blocker("understood", ctx),
    checkPassed: checkPassed(ctx),
  };
}

export const countDone = (p: Progress4) => STATES.filter((k) => p[k]).length;

/** A lesson counts as finished when every state that applies to it is ticked (lab / self-check only if the lesson has them). */
export function isFinished(p: Progress4, lesson: Lesson): boolean {
  return p.watched && p.understood && (!lesson.lab || p.labDone) && (lesson.selfCheck.length === 0 || p.checkPassed);
}
