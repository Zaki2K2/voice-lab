/** Workbook facts are English source text; application labels use the UI translation system. */
export type CitedText = { text: string; page: number };
export type WorkbookScript = { filename: string; code: string; page: number; fixes: string[]; language?: "python" | "shell"; browserCompatible?: boolean; provenance?: "workbook" | "supplementary" };
export type WorkbookAnswer = { question: string; answer: string; page: number; diagram?: string };
export type WorkbookDiagram = { id: string; title: string; page: number; nodes?: { name: string; detail: string; format?: string }[]; messages?: { direction: "right" | "left" | "both"; label: string; note?: string }[] };
export type WorkbookLab = {
  code: string; number: number; name: string; group: string; session: number;
  kind: "setup" | "code" | "drawing" | "questions" | "capture" | "writing";
  tools: string[]; pages: number[]; task: string; workbookStatus: string;
  why: CitedText[]; steps: CitedText[]; scripts: WorkbookScript[];
  workbookOutput: string; knowledge: CitedText[]; selfChecks: WorkbookAnswer[];
  notes: CitedText[]; installCommands: string[]; browserCompatible: boolean; modeReason: string;
  sourcePages: { page: number; text: string }[];
  special?: {
    invite?: string; headers?: { header: string; line: string; annotation: string; page: number }[];
    puzzles?: { offer: string; supports: string; answer: string; why: string; page: number }[];
    annotationRows?: { item: string; hint: string; initial?: string }[];
    modelAnswer?: string; factCard?: { term: string; text: string; page: number }[];
    diagrams?: WorkbookDiagram[]; commands?: string[];
  };
};
