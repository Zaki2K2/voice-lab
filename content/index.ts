import { Lesson, type LessonId } from "./schema";
import { STAGES } from "./stages";

// One file per lesson; add a line here when you add a file (see docs/HOW_TO_ADD_A_LESSON.md).
import O01 from "./lessons/O01"; import O02 from "./lessons/O02"; import O03 from "./lessons/O03"; import O04 from "./lessons/O04";
import O05 from "./lessons/O05"; import O06 from "./lessons/O06"; import O07 from "./lessons/O07";
import A01 from "./lessons/A01"; import A01yt from "./lessons/A01-yt1"; import A02 from "./lessons/A02"; import A03 from "./lessons/A03";
import A04 from "./lessons/A04"; import A05 from "./lessons/A05"; import A06 from "./lessons/A06"; import A07 from "./lessons/A07";
import A08 from "./lessons/A08"; import A09 from "./lessons/A09"; import A09yt from "./lessons/A09-yt1"; import A10 from "./lessons/A10";
import A10yt from "./lessons/A10-yt1"; import A11 from "./lessons/A11"; import A12 from "./lessons/A12"; import A13 from "./lessons/A13";
import A14 from "./lessons/A14"; import A15 from "./lessons/A15"; import A16 from "./lessons/A16"; import A17 from "./lessons/A17";

const RAW = [O01, O02, O03, O04, O05, O06, O07, A01, A01yt, A02, A03, A04, A05, A06, A07, A08, A09, A09yt, A10, A10yt, A11, A12, A13, A14, A15, A16, A17];

export const LESSONS: Lesson[] = RAW.map((l) => Lesson.parse(l));
export const LESSON_BY_ID = new Map<string, Lesson>(LESSONS.map((l) => [l.id, l]));
export { STAGES };
export const lessonsOf = (stageId: string): Lesson[] => (STAGES.find((s) => s.id === stageId)?.lessons ?? []).map((id) => LESSON_BY_ID.get(id)!).filter(Boolean);
export const stageOf = (l: Lesson) => STAGES.find((s) => s.id === l.stageId)!;
/** Optional extras (YouTube videos) do not count as main lessons */
export const isMain = (l: Lesson) => l.source === "voltek";
export type { Lesson, LessonId };
