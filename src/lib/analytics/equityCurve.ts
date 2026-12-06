import type { ClosedTrade, EquityPoint } from "../../types/analytics";
import { toCents } from "./math";
import { sortByClose } from "./winRate";

export function equityCurve(
  trades: ClosedTrade[],
  startingBalance: number,
): EquityPoint[] {
  let cents = toCents(startingBalance);
  return sortByClose(trades).map((t) => {
    cents += toCents(t.pnl);
    return {
      tradeId: t.id,
      closedAt: t.closedAt,
      pnl: t.pnl,
      balance: cents / 100,
    };
  });
}
