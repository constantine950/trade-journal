import type { Trade } from "./trade";

// A finished trade with a P&L: the only kind statistics can use.
export type ClosedTrade = Trade & { pnl: number; closedAt: string };

export interface WinLossStats {
  total: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number | null; // 0.6 means 60%. null when there are no trades.
}

export interface Streaks {
  longestWin: number;
  longestLoss: number;
  current: { type: "win" | "loss" | "none"; length: number };
}

export interface RiskStats {
  totalPnl: number;
  grossProfit: number;
  grossLoss: number; // shown as a positive number
  avgWin: number | null;
  avgLoss: number | null; // positive
  payoffRatio: number | null; // avgWin / avgLoss
  profitFactor: number | null; // grossProfit / grossLoss. null if you've had no losses.
  expectancy: number | null; // average money made per trade
  rTrades: number; // how many trades had a risk amount, so R is known
  avgR: number | null; // expectancy in R
  bestR: number | null;
  worstR: number | null;
}

export interface EquityPoint {
  tradeId: string;
  closedAt: string;
  pnl: number;
  balance: number;
}

export interface DrawdownStats {
  maxDrawdown: number; // biggest fall from a peak, in money
  maxDrawdownPct: number | null; // biggest fall as a fraction of the peak (0.2 = 20%)
  currentDrawdown: number;
  currentDrawdownPct: number | null;
}

export interface GroupStats {
  key: string;
  trades: number;
  wins: number;
  winRate: number | null;
  totalPnl: number;
  avgR: number | null;
}

export interface Analytics {
  startingBalance: number;
  endingBalance: number;
  tradeCount: number;
  winLoss: WinLossStats;
  streaks: Streaks;
  risk: RiskStats;
  equity: EquityPoint[];
  drawdown: DrawdownStats;
  bySession: GroupStats[];
  bySymbol: GroupStats[];
  byStrategy: GroupStats[];
  byDirection: GroupStats[];
}
