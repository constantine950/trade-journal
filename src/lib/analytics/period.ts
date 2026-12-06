import type { Analytics, ClosedTrade } from "../../types/analytics";
import type { Trade } from "../../types/trade";
import { computeAnalytics } from "./index";
import { sumMoney } from "./math";
import { closedTrades } from "./winRate";

export interface Window {
  from?: Date;
  to?: Date;
  symbol?: string;
}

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
