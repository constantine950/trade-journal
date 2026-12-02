import { computeAnalytics } from "./analytics";
import type { Trade } from "@/types/trade";

const RISK = 50; // dollars risked per trade
const R_RESULTS = [
  2.1, -1, -1, 1.6, 0.8, -1, -1, -1, 3.2, 1.5, -1, 1.1, -1, -1, 2.4, 0.9, -1,
  -1, 3.6, -1, 1.3, -1, 1.0, -1, -1, -1, 2.2, 2.5, -1, 1.4,
];
const OPEN_HOURS = [3, 8, 9, 13, 14, 17]; // UTC, so the sessions vary
const SYMBOLS = ["EURUSD", "BTCUSDT", "GBPUSD", "XAUUSD", "ETHUSDT"];
const STRATEGIES = ["Breakout", "Pullback", "Range fade"];
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const FIRST_DAY = Date.UTC(2026, 8, 1); // 1 September 2026

export const SAMPLE_STARTING_BALANCE = 1000;

export const SAMPLE_TRADES: Trade[] = R_RESULTS.map((r, i) => {
  const opened =
    FIRST_DAY + i * 2 * DAY + OPEN_HOURS[i % OPEN_HOURS.length] * HOUR;
  const closed = opened + 2 * HOUR;
  const symbol = SYMBOLS[i % SYMBOLS.length];
  const created = new Date(FIRST_DAY).toISOString();

  return {
    id: `sample-${i}`,
    accountId: "sample",
    status: "closed",
    market: symbol.endsWith("USDT") ? "crypto" : "forex",
    symbol,
    direction: i % 3 === 2 ? "short" : "long",
    entryPrice: 1,
    exitPrice: 1,
    stopLoss: null,
    takeProfit: null,
    size: 1,
    riskAmount: RISK,
    fees: 0,
    pnl: Math.round(r * RISK * 100) / 100,
    rMultiple: r,
    openedAt: new Date(opened).toISOString(),
    closedAt: new Date(closed).toISOString(),
    strategy: STRATEGIES[i % STRATEGIES.length],
    tags: [],
    notes: null,
    screenshotUrl: null,
    createdAt: created,
    updatedAt: created,
  };
});

export const SAMPLE = computeAnalytics(SAMPLE_TRADES, SAMPLE_STARTING_BALANCE);
