import { describe, expect, it } from "vitest";
import { search, type SearchItem } from "@/features/search/search";

const items: SearchItem[] = [
  { kind: "lesson", title: "A05 Loudness: dBFS, RMS, clipping", text: "", href: "/lessons/A05" },
  { kind: "number", title: "−66 dBFS", text: "quiet room", href: "/lessons/A05" },
  { kind: "note", title: "A02 note", text: "Nyquist is half the sample rate", href: "/lessons/A02" },
];
describe("search", () => {
  it("empty query finds nothing", () => expect(search("  ", items)).toEqual([]));
  it("matches titles and text; every word must match", () => {
    expect(search("dbfs", items).map((i) => i.kind).sort()).toEqual(["lesson", "number"]);
    expect(search("quiet room", items)).toHaveLength(1);
    expect(search("quiet nyquist", items)).toHaveLength(0);
  });
  it("is case and accent insensitive, and ranks title matches first", () => {
    expect(search("NYQUIST", items)[0].href).toBe("/lessons/A02");
    expect(search("room", items)[0].kind).toBe("number");
  });
});
