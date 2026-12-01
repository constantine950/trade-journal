import type { ClosedTrade, GroupStats } from "../../types/analytics";
import { mean, r2, sumMoney } from "./math";

// Group trades by anything (symbol, strategy, direction...) and total each group.
// Best performing group first.
export function statsBy(
  trades: ClosedTrade[],
  keyOf: (t: ClosedTrade) => string,
): GroupStats[] {
  const groups = new Map<string, ClosedTrade[]>();
  for (const t of trades) {
    const key = keyOf(t);
    const list = groups.get(key);
    if (list) list.push(t);
    else groups.set(key, [t]);
  }

  return [...groups.entries()]
    .map(([key, list]) => {
      const wins = list.filter((t) => t.pnl > 0).length;
      const rs = list
        .map((t) => t.rMultiple)
        .filter((r): r is number => r !== null);
      const avgR = mean(rs);
      return {
        key,
        trades: list.length,
        wins,
        winRate: wins / list.length,
        totalPnl: sumMoney(list.map((t) => t.pnl)),
        avgR: avgR === null ? null : r2(avgR),
      };
    })
    .sort((a, b) => b.totalPnl - a.totalPnl);
}
