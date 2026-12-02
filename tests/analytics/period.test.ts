import { describe, expect, it } from "vitest";
import { windowAnalytics } from "../../src/lib/analytics/period";
import { closed } from "./helpers";

// All close at 12:00 UTC: day 1 +100, day 2 -40, day 3 +60, day 4 -30
const history = () => [
  closed(100, 1),
  closed(-40, 2),
  closed(60, 3),
  closed(-30, 4),
];

describe("windowAnalytics", () => {
  it("covers everything when there is no window", () => {
    const a = windowAnalytics(history(), 1000);
    expect(a.tradeCount).toBe(4);
    expect(a.startingBalance).toBe(1000);
    expect(a.endingBalance).toBe(1090);
  });

  it("starts the curve from the balance at the start of the window", () => {
    const a = windowAnalytics(history(), 1000, {
      from: new Date("2026-01-03T00:00:00Z"),
    });
    expect(a.tradeCount).toBe(2);
    expect(a.startingBalance).toBe(1060); // 1000 + 100 - 40
    expect(a.endingBalance).toBe(1090);
    expect(a.drawdown.maxDrawdown).toBe(30); // 1120 down to 1090
  });

  it("leaves out a trade that closed exactly at the end of the window", () => {
    const a = windowAnalytics(history(), 1000, {
      from: new Date("2026-01-01T00:00:00Z"),
      to: new Date("2026-01-03T12:00:00.000Z"),
    });
    expect(a.tradeCount).toBe(2);
    expect(a.endingBalance).toBe(1060);
  });

  it("still counts other symbols in the starting balance when filtering by symbol", () => {
    const trades = [closed(50, 1, { symbol: "GBPUSD" }), closed(20, 2)];
    const a = windowAnalytics(trades, 1000, {
      from: new Date("2026-01-02T00:00:00Z"),
      symbol: "eurusd",
    });
    expect(a.tradeCount).toBe(1);
    expect(a.startingBalance).toBe(1050);
    expect(a.endingBalance).toBe(1070);
  });

  it("handles a window with no trades", () => {
    const a = windowAnalytics(history(), 1000, {
      from: new Date("2026-02-01T00:00:00Z"),
    });
    expect(a.tradeCount).toBe(0);
    expect(a.startingBalance).toBe(1090);
    expect(a.endingBalance).toBe(1090);
  });
});
