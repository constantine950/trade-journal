import type { Analytics } from "../../types/analytics";
import type { Trade } from "../../types/trade";
import { statsBy } from "./breakdown";
import { drawdownStats } from "./drawdown";
import { equityCurve } from "./equityCurve";
import { riskStats } from "./riskReward";
import { statsBySession } from "./sessions";
import { closedTrades, streaks, winLossStats } from "./winRate";

export function computeAnalytics(
  trades: Trade[],
  startingBalance: number,
): Analytics {
  const closed = closedTrades(trades);
  const equity = equityCurve(closed, startingBalance);

  return {
    startingBalance,
    endingBalance: equity.length
      ? equity[equity.length - 1].balance
      : startingBalance,
    tradeCount: closed.length,
    winLoss: winLossStats(closed),
    streaks: streaks(closed),
    risk: riskStats(closed),
    equity,
    drawdown: drawdownStats(equity, startingBalance),
    bySession: statsBySession(closed),
    bySymbol: statsBy(closed, (t) => t.symbol),
    byStrategy: statsBy(closed, (t) => t.strategy ?? "No strategy"),
    byDirection: statsBy(closed, (t) => t.direction),
  };
}
