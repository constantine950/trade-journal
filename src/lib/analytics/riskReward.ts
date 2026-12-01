import type { ClosedTrade, RiskStats } from "../../types/analytics";
import { mean, r2, sumMoney } from "./math";

export function riskStats(trades: ClosedTrade[]): RiskStats {
  const profits = trades.filter((t) => t.pnl > 0).map((t) => t.pnl);
  const losses = trades.filter((t) => t.pnl < 0).map((t) => -t.pnl);

  const grossProfit = sumMoney(profits);
  const grossLoss = sumMoney(losses);
  const totalPnl = sumMoney(trades.map((t) => t.pnl));

  const avgWin = profits.length ? grossProfit / profits.length : null;
  const avgLoss = losses.length ? grossLoss / losses.length : null;

  // Only trades where you entered a risk amount have an R-multiple.
  const rs = trades
    .map((t) => t.rMultiple)
    .filter((r): r is number => r !== null);
  const avgR = mean(rs);

  return {
    totalPnl,
    grossProfit,
    grossLoss,
    avgWin: avgWin === null ? null : r2(avgWin),
    avgLoss: avgLoss === null ? null : r2(avgLoss),
    payoffRatio:
      avgWin !== null && avgLoss !== null && avgLoss > 0
        ? r2(avgWin / avgLoss)
        : null,
    // No losing trades yet means the ratio is infinite, so we report null instead.
    profitFactor: grossLoss > 0 ? r2(grossProfit / grossLoss) : null,
    expectancy: trades.length ? r2(totalPnl / trades.length) : null,
    rTrades: rs.length,
    avgR: avgR === null ? null : r2(avgR),
    bestR: rs.length ? Math.max(...rs) : null,
    worstR: rs.length ? Math.min(...rs) : null,
  };
}
