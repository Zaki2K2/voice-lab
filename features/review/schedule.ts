/** Spaced repetition: again → 1 day → 3 → 7 → 14 days. Pure functions, all state is plain JSON. */
export const DAY = 24 * 60 * 60 * 1000;
export const INTERVAL_DAYS = [1, 3, 7, 14] as const;

export type Card = {
  id: string; // stable id, e.g. "formula:A05:0"
  front: string;
  back: string;
  from: string; // lesson id or "glossary"
  successes: number; // consecutive "good" answers
  due: number; // epoch ms
};

export const newCard = (c: Pick<Card, "id" | "front" | "back" | "from">, now: number): Card => ({ ...c, successes: 0, due: now });

export const isDue = (c: Card, now: number) => c.due <= now;
export const dueCount = (cards: Card[], now: number) => cards.filter((c) => isDue(c, now)).length;

export function grade(c: Card, result: "again" | "good", now: number): Card {
  if (result === "again") return { ...c, successes: 0, due: now + INTERVAL_DAYS[0] * DAY };
  const days = INTERVAL_DAYS[Math.min(c.successes, INTERVAL_DAYS.length - 1)];
  return { ...c, successes: c.successes + 1, due: now + days * DAY };
}

/** Next interval in days if answered "good" (for the button label) */
export const nextDays = (c: Card) => INTERVAL_DAYS[Math.min(c.successes, INTERVAL_DAYS.length - 1)];

export function parseCards(json: string): Card[] {
  const v = JSON.parse(json);
  if (!Array.isArray(v)) throw new Error("expected a list of cards");
  return v.map((c) => {
    if (typeof c?.id !== "string" || typeof c.front !== "string" || typeof c.back !== "string") throw new Error("bad card");
    return { id: c.id, front: c.front, back: c.back, from: String(c.from ?? ""), successes: Number(c.successes) || 0, due: Number(c.due) || 0 };
  });
}
