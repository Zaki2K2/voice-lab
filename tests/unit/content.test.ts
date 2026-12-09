import { describe, expect, it } from "vitest";
import { LESSONS, LESSON_BY_ID, STAGES } from "@/content";
import { Lesson } from "@/content/schema";

describe("content schema", () => {
  it("every lesson file is valid and ids are unique", () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });
  it("every stage lists existing lessons whose stageId matches", () => {
    for (const s of STAGES) for (const id of s.lessons) expect(LESSON_BY_ID.get(id)?.stageId).toBe(s.id);
  });
  it("supports points to an existing lesson", () => {
    for (const l of LESSONS) for (const s of l.supports ?? []) expect(LESSON_BY_ID.has(s)).toBe(true);
  });
  it("A05 is the filled reference lesson", () => {
    const a = LESSON_BY_ID.get("A05")!;
    expect(a.duration).toBe("5:19");
    expect(a.chapters).toHaveLength(8);
    expect(a.keyNumbers.map((k) => k.value)).toEqual(["−35 to −19 dBFS", "≈ −66 dBFS", "20 ms"]);
    expect(a.selfCheck).toEqual([]);
  });
  it("rejects bad data", () => {
    expect(() => Lesson.parse({ id: "x", stageId: "A", title: "t", source: "voltek" })).toThrow();
    expect(() => Lesson.parse({ id: "A99", stageId: "A", title: "t", source: "voltek", selfCheck: [{ question: "q", options: ["a", "b"], answer: 5, why: "" }] })).toThrow();
    expect(() => Lesson.parse({ id: "A99", stageId: "A", title: "t", source: "voltek", duration: "5m" })).toThrow();
  });
});
