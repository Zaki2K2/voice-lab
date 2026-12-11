export type RunArtifact = { name: string; path: string; description: string };
export type RunComparison = { label: string; workbook: string; actual: string; match: boolean; reason?: string };
export type RunEvidence = { status: "yes" | "stand-in" | "blocked"; console: string; artifacts?: RunArtifact[]; comparisons?: RunComparison[]; blockers?: string[]; standIn?: string };
