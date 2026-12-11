import { executeLab } from "@/features/workbook/runner-server";
import { RUNNER_DISABLED, runnerAllowed } from "@/features/workbook/runner-security";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const enabled = runnerAllowed(request);
  return Response.json({ enabled, reason: enabled ? "Development server on your own computer" : RUNNER_DISABLED }, { status: enabled ? 200 : 403, headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  if (!runnerAllowed(request)) return Response.json({ error: RUNNER_DISABLED }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "JSON required" }, { status: 415 });
  try {
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: "Code required" }, { status: 400 });
    const chunks: Uint8Array[] = []; let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 512 * 1024) { await reader.cancel(); return Response.json({ error: "Code limit exceeded" }, { status: 413 }); }
      chunks.push(value);
    }
    const text = Buffer.concat(chunks).toString("utf8");
    return await executeLab((await params).code, JSON.parse(text), request.signal);
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Run failed" }, { status: 400 }); }
}
