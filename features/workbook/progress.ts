export type WorkbookProgress = { steps: number[]; ran: boolean; revealed: string[]; done: boolean; started: boolean };
export const EMPTY_PROGRESS: WorkbookProgress = { steps: [], ran: false, revealed: [], done: false, started: false };
export function workbookState(progress?: Partial<WorkbookProgress>): "new" | "doing" | "done" {
  return progress?.done ? "done" : progress?.started || progress?.ran || progress?.steps?.length || progress?.revealed?.length ? "doing" : "new";
}
