export type SearchItem = { kind: "lesson" | "term" | "formula" | "number" | "note" | "question"; title: string; text: string; href: string; lesson?: string };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Every word of the query must appear (title hits rank higher). Empty query → nothing. */
export function search(query: string, items: SearchItem[], limit = 30): SearchItem[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: [number, SearchItem][] = [];
  for (const it of items) {
    const t = norm(it.title), x = norm(it.text);
    let score = 0, ok = true;
    for (const w of words) {
      if (t.startsWith(w)) score += 5; else if (t.includes(w)) score += 3; else if (x.includes(w)) score += 1; else { ok = false; break; }
    }
    if (ok) scored.push([score, it]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).slice(0, limit).map((s) => s[1]);
}
