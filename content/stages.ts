import { Stage } from "./schema";

/** Course order. Stage A has 28 items in the course; only the ones below are known (TODO(content): items 18–28). */
export const STAGES: Stage[] = [
  Stage.parse({
    id: "O", title: "Orientation", order: 0,
    lessons: ["O01", "O02", "O03", "O04", "O05", "O06", "O07"],
    stageCheck: { questions: 2, passMark: 80 },
  }),
  Stage.parse({
    id: "A", title: "Stage A: Sound, telephony and real-time networks", order: 1,
    lessons: ["A01", "A01-yt1", "A02", "A03", "A04", "A05", "A06", "A07", "A08", "A09", "A09-yt1", "A10", "A10-yt1", "A11", "A12", "A13", "A14", "A15", "A16", "A17"],
    stageCheck: { questions: 2, passMark: 80 }, // TODO(content): verify the Stage A check against the course
    totalItems: 28,
  }),
];
