import { describe, expect, it } from "vitest";
import { equityCurve } from "../../src/lib/analytics/equityCurve";
import { closedTrades } from "../../src/lib/analytics/winRate";
import { closed } from "./helpers";

describe("equityCurve", () => {
  it("builds the balance in close order, whatever order trades arrive in", () => {
    const trades = closedTrades([
      closed(-50, 3),
      closed(100, 1),
      closed(30, 2),
    ]);
    expect(equityCurve(trades, 1000).map((p) => p.balance)).toEqual([
      1100, 1130, 1080,
    ]);
  });

  it("doesn't drift on decimals", () => {
    const trades = closedTrades([closed(0.1, 1), closed(0.2, 2)]);
    expect(equityCurve(trades, 0)[1].balance).toBe(0.3);
  });

  it("is empty with no trades", () => {
    expect(equityCurve([], 1000)).toEqual([]);
  });
});
