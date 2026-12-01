import type { ClosedTrade, Streaks, WinLossStats } from "../../types/analytics";
import type { Trade } from "../../types/trade";

// Open trades have no result yet, so they never count in any statistic.
export function closedTrades(trades: Trade[]): ClosedTrade[] {
  return trades.filter(
    (t): t is ClosedTrade =>
      t.status === "closed" && t.pnl !== null && t.closedAt !== null,
  );
}

// Oldest close first. Ties break on open time, then id, so the order is always the same.
export function sortByClose<
  T extends { closedAt: string; openedAt: string; id: string },
>(trades: T[]): T[] {
  return [...trades].sort(
    (a, b) =>
      Date.parse(a.closedAt) - Date.parse(b.closedAt) ||
      Date.parse(a.openedAt) - Date.parse(b.openedAt) ||
      a.id.localeCompare(b.id),
  );
}

// Win rate = wins / ALL closed trades. A breakeven trade is not a win.
export function winLossStats(trades: ClosedTrade[]): WinLossStats {
  let wins = 0;
  let losses = 0;
  let breakeven = 0;
  for (const t of trades) {
    if (t.pnl > 0) wins++;
    else if (t.pnl < 0) losses++;
    else breakeven++;
  }
  const total = trades.length;
  return {
    total,
    wins,
    losses,
    breakeven,
    winRate: total ? wins / total : null,
  };
}

// A breakeven trade ends a streak, because it's neither a win nor a loss.
export function streaks(trades: ClosedTrade[]): Streaks {
  let longestWin = 0;
  let longestLoss = 0;
  let run = 0;
  let runType: "win" | "loss" | "none" = "none";

  for (const t of sortByClose(trades)) {
    const type = t.pnl > 0 ? "win" : t.pnl < 0 ? "loss" : "none";
    if (type === "none") {
      run = 0;
      runType = "none";
      continue;
    }
    if (type === runType) run++;
    else {
      runType = type;
      run = 1;
    }
    if (type === "win") longestWin = Math.max(longestWin, run);
    else longestLoss = Math.max(longestLoss, run);
  }

  return {
    longestWin,
    longestLoss,
    current: { type: runType, length: runType === "none" ? 0 : run },
  };
}
