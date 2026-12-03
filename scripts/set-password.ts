import pg from "pg";
import { hashPassword } from "../src/lib/password";

const [email, password] = process.argv.slice(2);

if (!email || !password || password.length < 8) {
  console.error(
    "Usage: pnpm set-password <email> <new-password, 8+ characters>",
  );
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

pool
  .query(
    "UPDATE users SET password_hash = $1 WHERE lower(email) = lower($2) RETURNING id",
    [await hashPassword(password), email],
  )
  .then(async (r) => {
    if (!r.rowCount) {
      console.error("No user with that email");
      process.exitCode = 1;
      return;
    }
    await pool.query("DELETE FROM sessions WHERE user_id = $1", [r.rows[0].id]);
    console.log("Password changed. Existing sessions were ended.");
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
