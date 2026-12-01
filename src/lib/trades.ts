import { pool } from "./db";
import type { Trade } from "@/types/trade";
import type { TradeInput } from "./validators";

// Postgres hands back numeric columns as strings (to avoid losing precision).
// For charts and stats, normal JS numbers are fine.
const num = (v: string | null) => (v === null ? null : Number(v));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTrade(r: any): Trade {
  const pnl = num(r.pnl);
  const riskAmount = num(r.risk_amount);
  return {
    id: r.id,
    accountId: r.account_id,
    status: r.closed_at ? "closed" : "open",
    market: r.market,
    symbol: r.symbol,
    direction: r.direction,
    entryPrice: Number(r.entry_price),
    exitPrice: num(r.exit_price),
    stopLoss: num(r.stop_loss),
    takeProfit: num(r.take_profit),
    size: Number(r.size),
    riskAmount,
    fees: Number(r.fees),
    pnl,
    rMultiple:
      pnl !== null && riskAmount
        ? Math.round((pnl / riskAmount) * 100) / 100
        : null,
    openedAt: r.opened_at.toISOString(),
    closedAt: r.closed_at ? r.closed_at.toISOString() : null,
    strategy: r.strategy,
    tags: r.tags,
    notes: r.notes,
    screenshotUrl: r.screenshot_url,
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
  };
}

// Same column order for insert and update.
function values(t: TradeInput) {
  return [
    t.market,
    t.symbol,
    t.direction,
    t.entryPrice,
    t.exitPrice ?? null,
    t.stopLoss ?? null,
    t.takeProfit ?? null,
    t.size,
    t.riskAmount ?? null,
    t.fees,
    t.pnl ?? null,
    t.openedAt,
    t.closedAt ?? null,
    t.strategy ?? null,
    t.tags,
    t.notes ?? null,
    t.screenshotUrl ?? null,
  ];
}

async function defaultAccountId(): Promise<string> {
  const { rows } = await pool.query(
    "SELECT id FROM accounts ORDER BY created_at LIMIT 1",
  );
  if (!rows[0]) throw new Error("No account found. Run pnpm migrate.");
  return rows[0].id;
}

export async function createTrade(input: TradeInput): Promise<Trade> {
  const accountId = await defaultAccountId();
  const { rows } = await pool.query(
    `INSERT INTO trades
       (market, symbol, direction, entry_price, exit_price, stop_loss, take_profit,
        size, risk_amount, fees, pnl, opened_at, closed_at, strategy, tags, notes,
        screenshot_url, account_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
     RETURNING *`,
    [...values(input), accountId],
  );
  return toTrade(rows[0]);
}

export async function listTrades(opts: {
  status?: "open" | "closed";
  symbol?: string;
  limit: number;
  offset: number;
}): Promise<Trade[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (opts.status === "open") where.push("closed_at IS NULL");
  if (opts.status === "closed") where.push("closed_at IS NOT NULL");
  if (opts.symbol) {
    params.push(opts.symbol.toUpperCase());
    where.push(`symbol = $${params.length}`);
  }

  params.push(opts.limit, opts.offset);
  const { rows } = await pool.query(
    `SELECT * FROM trades
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY opened_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return rows.map(toTrade);
}

export async function getTrade(id: string): Promise<Trade | null> {
  const { rows } = await pool.query("SELECT * FROM trades WHERE id = $1", [id]);
  return rows[0] ? toTrade(rows[0]) : null;
}

export async function updateTrade(
  id: string,
  input: TradeInput,
): Promise<Trade | null> {
  const { rows } = await pool.query(
    `UPDATE trades SET
       market=$1, symbol=$2, direction=$3, entry_price=$4, exit_price=$5, stop_loss=$6,
       take_profit=$7, size=$8, risk_amount=$9, fees=$10, pnl=$11, opened_at=$12,
       closed_at=$13, strategy=$14, tags=$15, notes=$16, screenshot_url=$17,
       updated_at=now()
     WHERE id=$18
     RETURNING *`,
    [...values(input), id],
  );
  return rows[0] ? toTrade(rows[0]) : null;
}

export async function deleteTrade(id: string): Promise<boolean> {
  const r = await pool.query("DELETE FROM trades WHERE id = $1", [id]);
  return (r.rowCount ?? 0) > 0;
}
