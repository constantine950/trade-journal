import type { ClosedTrade, EquityPoint } from "../../types/analytics";
import { toCents } from "./math";
import { sortByClose } from "./winRate";

// Account balance after each closed trade, oldest first.
export function equityCurve(
  trades: ClosedTrade[],
  startingBalance: number,
): EquityPoint[] {
  let cents = toCents(startingBalance); // whole cents, so there's no float drift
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
