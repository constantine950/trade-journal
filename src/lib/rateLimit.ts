// Counts failed logins per key, in memory. It resets when the server restarts, and
// several server copies would each count separately. Fine for one server.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const fails = new Map<string, { count: number; resetAt: number }>();

export function isBlocked(key: string): boolean {
  const f = fails.get(key);
  if (!f) return false;
  if (f.resetAt < Date.now()) {
    fails.delete(key);
    return false;
  }
  return f.count >= MAX_FAILS;
}

export function recordFail(key: string) {
  const now = Date.now();
  if (fails.size > 5000) {
    for (const [k, v] of fails) if (v.resetAt < now) fails.delete(k);
  }
  const f = fails.get(key);
  if (!f || f.resetAt < now)
    fails.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else f.count++;
}

export function clearFails(key: string) {
  fails.delete(key);
}
