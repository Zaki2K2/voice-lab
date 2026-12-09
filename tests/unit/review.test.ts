import { describe, expect, it } from "vitest";
import { DAY, dueCount, grade, newCard, parseCards } from "@/features/review/schedule";

const T0 = 1_000_000_000_000;
const c0 = newCard({ id: "x", front: "f", back: "b", from: "A05" }, T0);

describe("spaced repetition", () => {
  it("a new card is due now", () => expect(dueCount([c0], T0)).toBe(1));
  it("good moves 1 → 3 → 7 → 14 → 14 days", () => {
    let c = c0; const got: number[] = [];
    for (let i = 0; i < 5; i++) { c = grade(c, "good", T0); got.push((c.due - T0) / DAY); }
    expect(got).toEqual([1, 3, 7, 14, 14]);
  });
  it("again goes back to 1 day", () => {
    const c = grade(grade(grade(c0, "good", T0), "good", T0), "again", T0);
    expect(c.successes).toBe(0);
    expect(c.due - T0).toBe(DAY);
    expect(dueCount([c], T0)).toBe(0);
    expect(dueCount([c], T0 + DAY)).toBe(1);
  });
  it("import validates", () => {
    expect(parseCards(JSON.stringify([c0]))).toHaveLength(1);
    expect(() => parseCards("{}")).toThrow();
    expect(() => parseCards('[{"id":1}]')).toThrow();
  });
});
