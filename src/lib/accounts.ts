import { pool } from "./db";

export async function getDefaultAccount() {
  const { rows } = await pool.query(
    "SELECT id, name, currency, starting_balance FROM accounts ORDER BY created_at LIMIT 1",
  );
  if (!rows[0]) throw new Error("No account found. Run pnpm migrate.");
  return {
    id: rows[0].id as string,
    name: rows[0].name as string,
    currency: rows[0].currency as string,
    startingBalance: Number(rows[0].starting_balance),
  };
}
