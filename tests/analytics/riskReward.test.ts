import { describe, expect, it } from "vitest";
import { riskStats } from "../../src/lib/analytics/riskReward";
import { closedTrades } from "../../src/lib/analytics/winRate";
import { closed } from "./helpers";

describe("riskStats", () => {
  it("works out profit factor, payoff and expectancy", () => {
    const trades = closedTrades([
      closed(100, 1, { rMultiple: 2 }),
      closed(-50, 2, { rMultiple: -1 }),
      closed(200, 3, { rMultiple: 2 }),
      closed(-50, 4, { rMultiple: -1 }),
    ]);
    expect(riskStats(trades)).toMatchObject({
      totalPnl: 200,
      grossProfit: 300,
      grossLoss: 100,
      avgWin: 150,
      avgLoss: 50,
      payoffRatio: 3,
      profitFactor: 3,
      expectancy: 50,
      rTrades: 4,
      avgR: 0.5,
      bestR: 2,
      worstR: -1,
    });
  });

  it("leaves out trades with no risk amount when averaging R", () => {
    const s = riskStats(
      closedTrades([closed(100, 1, { rMultiple: 2 }), closed(50, 2)]),
    );
    expect(s.rTrades).toBe(1);
    expect(s.avgR).toBe(2);
  });

  it("reports no profit factor when there are no losses", () => {
    const s = riskStats(closedTrades([closed(100, 1), closed(50, 2)]));
    expect(s.profitFactor).toBeNull();
    expect(s.avgLoss).toBeNull();
    expect(s.payoffRatio).toBeNull();
    expect(s.grossLoss).toBe(0);
  });

  it("copes with no trades at all", () => {
    expect(riskStats([])).toMatchObject({
      totalPnl: 0,
      expectancy: null,
      avgR: null,
    });
  });
});
