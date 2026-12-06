import type { ClosedTrade, Streaks, WinLossStats } from "../../types/analytics";
import type { Trade } from "../../types/trade";

export function closedTrades(trades: Trade[]): ClosedTrade[] {
  return trades.filter(
    (t): t is ClosedTrade =>
      t.status === "closed" && t.pnl !== null && t.closedAt !== null,
  );
}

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
