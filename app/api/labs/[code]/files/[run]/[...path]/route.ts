import { readArtifact } from "@/features/workbook/runner-server";
import { RUNNER_DISABLED, runnerAllowed } from "@/features/workbook/runner-security";

export const runtime = "nodejs";
export async function GET(request: Request, { params }: { params: Promise<{ code: string; run: string; path: string[] }> }) {
  if (!runnerAllowed(request)) return Response.json({ error: RUNNER_DISABLED }, { status: 403 });
  try {
    const value = await params;
    return await readArtifact(value.code, value.run, value.path);
  } catch { return Response.json({ error: "Output file unavailable" }, { status: 404 }); }
}
