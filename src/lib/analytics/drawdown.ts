import type { DrawdownStats, EquityPoint } from "../../types/analytics";
import { r2, r4 } from "./math";

// Drawdown = how far you are below your highest balance so far.
// The starting balance counts as the first peak.
export function drawdownStats(
  points: EquityPoint[],
  startingBalance: number,
): DrawdownStats {
  let peak = startingBalance;
  let maxDd = 0;
  let maxPct: number | null = null;

  for (const p of points) {
    peak = Math.max(peak, p.balance);
    const dd = peak - p.balance;
    if (dd > maxDd) maxDd = dd;
    // A percentage of a zero (or negative) peak means nothing, so skip it.
    if (peak > 0) {
      const pct = dd / peak;
      if (maxPct === null || pct > maxPct) maxPct = pct;
    }
  }

  const last = points.length
    ? points[points.length - 1].balance
    : startingBalance;
  const current = peak - last;

  return {
    maxDrawdown: r2(maxDd),
    maxDrawdownPct: maxPct === null ? null : r4(maxPct),
    currentDrawdown: r2(current),
    currentDrawdownPct: peak > 0 ? r4(current / peak) : null,
  };
}
