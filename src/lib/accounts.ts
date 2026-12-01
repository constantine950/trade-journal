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

export async function getDefaultAccount(): Promise<Account> {
  const { rows } = await pool.query(
    "SELECT id, name, currency, starting_balance FROM accounts ORDER BY created_at LIMIT 1",
  );
  if (!rows[0]) throw new Error("No account found. Run pnpm migrate.");
  return toAccount(rows[0]);
}

export async function updateAccount(input: {
  name: string;
  currency: string;
  startingBalance: number;
}): Promise<Account> {
  const { rows } = await pool.query(
    `UPDATE accounts SET name = $1, currency = $2, starting_balance = $3
      WHERE id = (SELECT id FROM accounts ORDER BY created_at LIMIT 1)
      RETURNING id, name, currency, starting_balance`,
    [input.name, input.currency, input.startingBalance],
  );
  if (!rows[0]) throw new Error("No account found. Run pnpm migrate.");
  return toAccount(rows[0]);
}
