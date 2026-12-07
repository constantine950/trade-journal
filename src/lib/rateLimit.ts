import { createHash } from "node:crypto";
import { pool } from "./db";

const MAX_FAILS = 5;

const hash = (key: string) => createHash("sha256").update(key).digest("hex");

export async function isBlocked(key: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM login_attempts WHERE key = $1 AND reset_at > now() AND count >= $2",
    [hash(key), MAX_FAILS],
  );
  return (rowCount ?? 0) > 0;
}

export async function recordFail(key: string): Promise<void> {
  await pool.query("DELETE FROM login_attempts WHERE reset_at < now()");
  await pool.query(
    `INSERT INTO login_attempts (key, count, reset_at)
     VALUES ($1, 1, now() + interval '15 minutes')
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN login_attempts.reset_at < now() THEN 1 ELSE login_attempts.count + 1 END,
       reset_at = CASE WHEN login_attempts.reset_at < now()
                       THEN now() + interval '15 minutes' ELSE login_attempts.reset_at END`,
    [hash(key)],
  );
}

export async function clearFails(key: string): Promise<void> {
  await pool.query("DELETE FROM login_attempts WHERE key = $1", [hash(key)]);
}
