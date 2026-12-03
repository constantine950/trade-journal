import { pool } from "./db";
import type { Account } from "@/types/account";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toAccount(r: any): Account {
  return {
    id: r.id,
    name: r.name,
    currency: r.currency,
    startingBalance: Number(r.starting_balance),
  };
}

export async function getUserAccount(userId: string): Promise<Account> {
  const { rows } = await pool.query(
    `SELECT id, name, currency, starting_balance FROM accounts
      WHERE user_id = $1 ORDER BY created_at LIMIT 1`,
    [userId],
  );
  if (rows[0]) return toAccount(rows[0]);

  // Safety net: a user should always have one.
  const created = await pool.query(
    `INSERT INTO accounts (user_id, name) VALUES ($1, 'Main account')
     RETURNING id, name, currency, starting_balance`,
    [userId],
  );
  return toAccount(created.rows[0]);
}

export async function updateAccount(
  accountId: string,
  input: { name: string; currency: string; startingBalance: number },
): Promise<Account> {
  const { rows } = await pool.query(
    `UPDATE accounts SET name = $1, currency = $2, starting_balance = $3
      WHERE id = $4
      RETURNING id, name, currency, starting_balance`,
    [input.name, input.currency, input.startingBalance, accountId],
  );
  if (!rows[0]) throw new Error("Account not found");
  return toAccount(rows[0]);
}
