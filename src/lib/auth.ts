import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getUserAccount } from "./accounts";
import { pool } from "./db";
import { hashPassword } from "./password";
import { SESSION_COOKIE, SESSION_DAYS } from "./session";
import { HttpError } from "./utils";
import type { Account } from "@/types/account";
import type { User } from "@/types/user";

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

// Creates a user and gives them an account. The very first user adopts the
// account that existed before login did, so their trades aren't orphaned.
export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const passwordHash = await hashPassword(input.password);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3)
       RETURNING id, email, name`,
      [input.email, input.name, passwordHash],
    );
    const user = rows[0] as User;

    const claimed = await client.query(
      `UPDATE accounts SET user_id = $1
        WHERE id = (SELECT id FROM accounts WHERE user_id IS NULL
                     ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED)
        RETURNING id`,
      [user.id],
    );
    if (!claimed.rowCount) {
      await client.query(
        `INSERT INTO accounts (user_id, name) VALUES ($1, 'Main account')`,
        [user.id],
      );
    }

    await client.query("COMMIT");
    return user;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");

  await pool.query("DELETE FROM sessions WHERE expires_at < now()"); // tidy up old ones
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), userId, SESSION_DAYS],
  );

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // page scripts can't read it
    sameSite: "lax", // not sent on cross-site form posts
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token)
    await pool.query("DELETE FROM sessions WHERE token_hash = $1", [
      hashToken(token),
    ]);
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.name
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  return (rows[0] as User | undefined) ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) throw new HttpError(401, "Please log in");
  return user;
}

// Every data route starts with this: who is asking, and which account is theirs.
export async function requireAccount(): Promise<{
  user: User;
  account: Account;
}> {
  const user = await requireUser();
  return { user, account: await getUserAccount(user.id) };
}
