export type Market = "forex" | "crypto" | "other";
export type Direction = "long" | "short";

export interface Trade {
  id: string;
  accountId: string;
  status: "open" | "closed";
  market: Market;
  symbol: string;
  direction: Direction;
  entryPrice: number;
  exitPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  size: number;
  riskAmount: number | null;
  fees: number;
  pnl: number | null;
  // pnl / riskAmount. Only when the trade is closed and you entered the risk.
  rMultiple: number | null;
  openedAt: string;
  closedAt: string | null;
  strategy: string | null;
  tags: string[];
  notes: string | null;
  screenshotUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
