import { describe, expect, it } from "vitest";
import {
  closedTrades,
  streaks,
  winLossStats,
} from "../../src/lib/analytics/winRate";
import { closed, open } from "./helpers";

// win win loss win win win loss
const sequence = [100, 50, -40, 80, 20, 60, -30].map((pnl, i) =>
  closed(pnl, i + 1),
);

describe("winLossStats", () => {
  it("counts wins, losses and breakeven", () => {
    const s = winLossStats(closedTrades([...sequence, closed(0, 8)]));
    expect(s).toMatchObject({ total: 8, wins: 5, losses: 2, breakeven: 1 });
    expect(s.winRate).toBeCloseTo(5 / 8);
  });

  it("has no win rate when there are no trades", () => {
    expect(winLossStats([]).winRate).toBeNull();
  });

  it("ignores open trades", () => {
    expect(closedTrades([open(1), closed(10, 2)])).toHaveLength(1);
  });
});

describe("streaks", () => {
  it("finds the longest runs and the current one", () => {
    expect(streaks(closedTrades(sequence))).toEqual({
      longestWin: 3,
      longestLoss: 1,
      current: { type: "loss", length: 1 },
    });
  });

  it("doesn't depend on the order trades arrive in", () => {
    const shuffled = [...sequence].reverse();
    expect(streaks(closedTrades(shuffled)).longestWin).toBe(3);
  });

  it("ends a streak on a breakeven trade", () => {
    const s = streaks(
      closedTrades([closed(10, 1), closed(10, 2), closed(0, 3), closed(10, 4)]),
    );
    expect(s.longestWin).toBe(2);
    expect(s.current).toEqual({ type: "win", length: 1 });
  });
});
