import type { LessonInput } from "../schema";

// TODO(content): duration, courseUrl, teaches, youCan, lab, chapters, formulas, keyNumbers, selfCheck
const lesson: LessonInput = {
  id: "A01",
  stageId: "A",
  title: "The system map: one word, ten hops, seven formats",
  source: "voltek",
  interactiveRoute: "/a01",
  hops: [], // TODO(content): the ten hops of the system map
};

export default lesson;
