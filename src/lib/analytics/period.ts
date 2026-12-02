import type { Analytics, ClosedTrade } from "../../types/analytics";
import type { Trade } from "../../types/trade";
import { computeAnalytics } from "./index";
import { sumMoney } from "./math";
import { closedTrades } from "./winRate";

export interface Window {
  from?: Date; // included
  to?: Date; // not included
  symbol?: string;
}

// Statistics for one slice of your history (by CLOSE time).
// Everything closed before the slice is already part of your balance, so the
// curve starts from that balance. Those earlier trades count whatever the
// symbol filter says, because they changed your real account.
export function windowAnalytics(
  trades: Trade[],
  startingBalance: number,
  w: Window = {},
): Analytics {
  const closed = closedTrades(trades);
  const from = w.from?.getTime() ?? -Infinity;
  const to = w.to?.getTime() ?? Infinity;
  const at = (t: ClosedTrade) => Date.parse(t.closedAt);

  const before = closed.filter((t) => at(t) < from);
  const opening = sumMoney([startingBalance, ...before.map((t) => t.pnl)]);

  const symbol = w.symbol?.toUpperCase();
  const inWindow = closed.filter(
    (t) => at(t) >= from && at(t) < to && (!symbol || t.symbol === symbol),
  );

  return computeAnalytics(inWindow, opening);
}
