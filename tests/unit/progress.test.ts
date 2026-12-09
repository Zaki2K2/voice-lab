import { describe, expect, it } from "vitest";
import { Lesson } from "@/content/schema";
import { EMPTY_PROGRESS, blocker, checkPassed, countDone, reconcile, toggle, type Ctx } from "@/features/progress/rules";

const lesson = Lesson.parse({
  id: "A99", stageId: "A", title: "t", source: "voltek",
  chapters: [{ time: "0:00", title: "one" }, { time: "1:00", title: "two" }],
  selfCheck: [{ question: "q1", options: ["a", "b"], answer: 0, why: "" }, { question: "q2", options: ["a", "b"], answer: 1, why: "" }],
});
const ctx = (over: Partial<Ctx> = {}): Ctx => ({ lesson, notes: undefined, answers: undefined, stageCheck: { questions: 2, passMark: 80 }, ...over });

describe("four learning states", () => {
  it("watched and labDone can always be ticked", () => {
    expect(toggle(EMPTY_PROGRESS, "watched", ctx()).watched).toBe(true);
    expect(toggle(EMPTY_PROGRESS, "labDone", ctx()).labDone).toBe(true);
  });
  it("understood needs chapter notes", () => {
    expect(blocker("understood", ctx())).toBe("needs-notes");
    expect(toggle(EMPTY_PROGRESS, "understood", ctx())).toBe(EMPTY_PROGRESS);
    expect(toggle(EMPTY_PROGRESS, "understood", ctx({ notes: { 1: "my note" } })).understood).toBe(true);
    expect(blocker("understood", ctx({ notes: { 0: "   " } }))).toBe("needs-notes");
  });
  it("check passed needs the pass mark on the self-check", () => {
    expect(checkPassed(ctx())).toBe(false);
    expect(checkPassed(ctx({ answers: [0, 0] }))).toBe(false); // 50 %
    expect(checkPassed(ctx({ answers: [0, null] }))).toBe(false); // not finished
    expect(checkPassed(ctx({ answers: [0, 1] }))).toBe(true);
  });
  it("a lesson with no self-check can never pass", () => {
    const empty = Lesson.parse({ id: "A98", stageId: "A", title: "t", source: "voltek" });
    expect(checkPassed({ lesson: empty, notes: undefined, answers: [] })).toBe(false);
  });
  it("reconcile clears states that lost their requirement", () => {
    const all = { watched: true, understood: true, labDone: true, checkPassed: true };
    const r = reconcile(all, ctx());
    expect(r).toEqual({ watched: true, understood: false, labDone: true, checkPassed: false });
    expect(countDone(r)).toBe(2);
  });
  it("unticking is always allowed", () => {
    const p = { ...EMPTY_PROGRESS, understood: true };
    expect(toggle(p, "understood", ctx()).understood).toBe(false);
  });
});

import { isFinished } from "@/features/progress/rules";
describe("finished", () => {
  it("needs only the states that apply", () => {
    const bare = Lesson.parse({ id: "A97", stageId: "A", title: "t", source: "voltek" });
    expect(isFinished({ ...EMPTY_PROGRESS, watched: true, understood: true }, bare)).toBe(true);
    expect(isFinished({ ...EMPTY_PROGRESS, watched: true, understood: true }, lesson)).toBe(false);
  });
});
