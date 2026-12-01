import { describe, expect, it } from "vitest";
import { sessionOf, statsBySession } from "../../src/lib/analytics/sessions";
import { closedTrades } from "../../src/lib/analytics/winRate";
import { closed } from "./helpers";

describe("sessionOf", () => {
  it("puts boundaries in the right session", () => {
    expect(sessionOf("2026-01-01T00:00:00Z")).toBe("Asia");
    expect(sessionOf("2026-01-01T06:59:00Z")).toBe("Asia");
    expect(sessionOf("2026-01-01T07:00:00Z")).toBe("London");
    expect(sessionOf("2026-01-01T11:59:00Z")).toBe("London");
    expect(sessionOf("2026-01-01T12:00:00Z")).toBe("London/NY overlap");
    expect(sessionOf("2026-01-01T16:00:00Z")).toBe("New York");
    expect(sessionOf("2026-01-01T21:00:00Z")).toBe("Off-hours");
  });
});

describe("statsBySession", () => {
  it("groups by open time, in session order, skipping empty sessions", () => {
    const trades = closedTrades([
      closed(20, 3, { openedAt: "2026-01-03T14:00:00.000Z" }), // overlap
      closed(10, 1), // opens 10:00 = London
      closed(-5, 2), // London
      closed(7, 4, { openedAt: "2026-01-04T02:00:00.000Z" }), // Asia
    ]);
    const groups = statsBySession(trades);
    expect(groups.map((g) => g.key)).toEqual([
      "Asia",
      "London",
      "London/NY overlap",
    ]);
    expect(groups[1]).toMatchObject({ trades: 2, wins: 1, totalPnl: 5 });
  });
});
