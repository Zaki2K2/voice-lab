export const STORE_VERSION = 2;

/** Brings a saved progress object up to the current version. v1 (no marker) has the same shape, so it only gets stamped. */
export function migrate(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { __v: STORE_VERSION };
  const o = { ...(raw as Record<string, unknown>) };
  const v = typeof o.__v === "number" ? o.__v : 1;
  if (v > STORE_VERSION) return o; // written by a newer app: leave it alone
  o.__v = STORE_VERSION;
  return o;
}
