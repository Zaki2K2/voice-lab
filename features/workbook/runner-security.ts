import path from "node:path";
import { timingSafeEqual } from "node:crypto";

export const RUNNER_DISABLED = "Local runner only works on your own computer. Start with npm run dev.";
/** Keep OS/tool-discovery paths; do not pass application credentials to Python. */
export function runnerEnvironment(environment: Record<string, string | undefined> = process.env) {
  return Object.fromEntries(Object.entries(environment).filter(([key]) => /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|TEMP|TMP|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|UV_CACHE_DIR|PROGRAMFILES(?:\(X86\))?|PROGRAMW6432)$/i.test(key)));
}
export function runnerAllowed(request: Request, environment = process.env): boolean {
  if (environment.NODE_ENV === "production" || !environment.VOICE_LAB_INGRESS_SECRET) return false;
  const received = request.headers.get("x-voice-lab-ingress") ?? "";
  const expected = environment.VOICE_LAB_INGRESS_SECRET;
  const receivedBytes = Buffer.from(received), expectedBytes = Buffer.from(expected);
  if (receivedBytes.length !== expectedBytes.length || !timingSafeEqual(receivedBytes, expectedBytes)) return false;
  const url = new URL(request.url);
  if (!new Set(["localhost", "127.0.0.1", "[::1]"]).has(url.hostname)) return false;
  const host = request.headers.get("host");
  let publicUrl: URL;
  try { publicUrl = host ? new URL(`${url.protocol}//${host}`) : new URL(url.origin); } catch { return false; }
  if (!new Set(["localhost", "127.0.0.1", "[::1]"]).has(publicUrl.hostname) || publicUrl.username || publicUrl.password || publicUrl.pathname !== "/") return false;
  const origin = request.headers.get("origin");
  if (origin && origin !== publicUrl.origin) return false;
  if (request.method !== "GET" && origin !== publicUrl.origin) return false;
  const site = request.headers.get("sec-fetch-site");
  return !site || site === "same-origin" || site === "none";
}

export function safeLabCode(code: string) { return /^(?:a\d{2}|setup|sip-lesson-1)$/.test(code); }
export function safeScriptName(name: string) { return /^[a-zA-Z0-9][a-zA-Z0-9_-]*\.py$/.test(name); }
export function isInside(root: string, target: string) {
  const relative = path.relative(root, target);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
