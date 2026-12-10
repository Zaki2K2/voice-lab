import { z } from "zod";

/** Typed, validated course content. Everything here is entered by the course owner; empty means "not written yet". */
export const LessonId = z.string().regex(/^(O\d{2}|[A-Z]\d{2}(-yt\d)?)$/, "lesson id like A05, O01 or A09-yt1");
export type LessonId = z.infer<typeof LessonId>;

export const Chapter = z.object({
  /** video timestamp; leave out when the source notes have none */
  time: z.string().regex(/^\d+:\d{2}$/).optional(),
  title: z.string().min(1),
  myNotes: z.string().optional(),
  formula: z.string().optional(),
  figure: z.string().optional(),
});

export const SelfCheck = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  answer: z.number().int().min(0),
  why: z.string(),
}).refine((q) => q.answer < q.options.length, "answer must be an index of options");

export const WidgetId = z.enum(["dbfs-meter"]);
export type WidgetId = z.infer<typeof WidgetId>;

export const Lesson = z.object({
  id: LessonId,
  stageId: z.string(),
  title: z.string().min(1),
  duration: z.string().regex(/^\d+:\d{2}$/).optional(),
  source: z.enum(["voltek", "youtube"]),
  channel: z.string().optional(),
  courseUrl: z.string().url().optional(),
  teaches: z.string().optional(),
  youCan: z.string().optional(),
  lab: z.string().optional(),
  labFolder: z.enum(["L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9"]).optional(),
  chapters: z.array(Chapter).default([]),
  terms: z.array(z.string()).default([]),
  formulas: z.array(z.object({ label: z.string(), tex: z.string() })).default([]),
  keyNumbers: z.array(z.object({ value: z.string(), meaning: z.string() })).default([]),
  widget: WidgetId.optional(),
  /** route of the existing interactive lesson in this app, if there is one */
  interactiveRoute: z.string().optional(),
  selfCheck: z.array(SelfCheck).default([]),
  supports: z.array(LessonId).optional(),
  /** only used by A01: the hops and formats of the system map */
  hops: z.array(z.string()).optional(),
});
export type Lesson = z.infer<typeof Lesson>;
/** What a content file may leave out */
export type LessonInput = z.input<typeof Lesson>;

export const Stage = z.object({
  id: z.string(),
  title: z.string(),
  order: z.number().int(),
  lessons: z.array(LessonId),
  stageCheck: z.object({ questions: z.number().int().positive(), passMark: z.number().min(0).max(100) }).optional(),
  /** how many items the course says the stage has, when known (for the "upcoming lessons" placeholder) */
  totalItems: z.number().int().optional(),
});
export type Stage = z.infer<typeof Stage>;
