import { describe, expect, it } from "vitest";
import { drawdownStats } from "../../src/lib/analytics/drawdown";
import { equityCurve } from "../../src/lib/analytics/equityCurve";
import { closedTrades } from "../../src/lib/analytics/winRate";
import { closed } from "./helpers";

const curve = (pnls: number[], start: number) =>
  equityCurve(closedTrades(pnls.map((p, i) => closed(p, i + 1))), start);

describe("drawdownStats", () => {
  it("finds the biggest fall from a peak", () => {
    // balances: 1200, 1100, 950, 1350, 1300
    const points = curve([200, -100, -150, 400, -50], 1000);
    const dd = drawdownStats(points, 1000);
    expect(dd.maxDrawdown).toBe(250); // 1200 down to 950
    expect(dd.maxDrawdownPct).toBeCloseTo(0.2083, 4);
    expect(dd.currentDrawdown).toBe(50); // 1350 down to 1300
  });

  it("counts the starting balance as the first peak", () => {
    const dd = drawdownStats(curve([-100], 1000), 1000);
    expect(dd.maxDrawdown).toBe(100);
    expect(dd.maxDrawdownPct).toBe(0.1);
  });

  it("has no percentage when the starting balance is zero", () => {
    const dd = drawdownStats(curve([-100], 0), 0);
    expect(dd.maxDrawdown).toBe(100);
    expect(dd.maxDrawdownPct).toBeNull();
  });

  it("is zero with no trades", () => {
    expect(drawdownStats([], 1000)).toMatchObject({
      maxDrawdown: 0,
      currentDrawdown: 0,
    });
  });
});
