import type { Trade } from "../../src/types/trade";

let counter = 0;
const pad = (n: number) => String(n).padStart(2, "0");

// A closed trade that finished on day `day` of January 2026 (higher day = later).
export function closed(
  pnl: number,
  day: number,
  extra: Partial<Trade> = {},
): Trade {
  counter++;
  return {
    id: `t${counter}`,
    accountId: "acc",
    status: "closed",
    market: "forex",
    symbol: "EURUSD",
    direction: "long",
    entryPrice: 1,
    exitPrice: 1.1,
    stopLoss: null,
    takeProfit: null,
    size: 1,
    riskAmount: null,
    fees: 0,
    pnl,
    rMultiple: null,
    openedAt: `2026-01-${pad(day)}T10:00:00.000Z`,
    closedAt: `2026-01-${pad(day)}T12:00:00.000Z`,
    strategy: null,
    tags: [],
    notes: null,
    screenshotUrl: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...extra,
  };
}

export function open(day: number): Trade {
  return {
    ...closed(0, day),
    status: "open",
    exitPrice: null,
    pnl: null,
    closedAt: null,
  };
}
