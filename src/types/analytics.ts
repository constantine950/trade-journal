import type { Trade } from "./trade";

export type ClosedTrade = Trade & { pnl: number; closedAt: string };

export interface WinLossStats {
  total: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number | null;
}

export interface Streaks {
  longestWin: number;
  longestLoss: number;
  current: { type: "win" | "loss" | "none"; length: number };
}

export interface RiskStats {
  totalPnl: number;
  grossProfit: number;
  grossLoss: number;
  avgWin: number | null;
  avgLoss: number | null;
  payoffRatio: number | null;
  profitFactor: number | null;
  expectancy: number | null;
  rTrades: number;
  avgR: number | null;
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
  maxDrawdown: number;
  maxDrawdownPct: number | null;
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
