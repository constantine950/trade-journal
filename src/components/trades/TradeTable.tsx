"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  formatDate,
  formatMoney,
  formatPrice,
  formatR,
  pnlColor,
} from "@/lib/format";
import type { Trade } from "@/types/trade";

// The colored bar on the left of each row: the result, readable at a glance.
function edge(t: Trade) {
  if (t.pnl === null) return "border-accent"; // still open
  if (t.pnl > 0) return "border-gain";
  if (t.pnl < 0) return "border-loss";
  return "border-rule"; // breakeven
}

export function TradeTable({
  trades,
  currency,
}: {
  trades: Trade[];
  currency: string;
}) {
  const router = useRouter();

  if (trades.length === 0) {
    return (
      <div className="rounded-md border border-rule bg-panel p-8 text-center text-sm text-muted">
        No trades here yet.{" "}
        <Link href="/trades/new" className="font-medium text-accent underline">
          Log a trade
        </Link>
      </div>
    );
  }

  const head = "px-3 py-2.5 font-medium";

  return (
    <div className="overflow-x-auto rounded-md border border-rule bg-panel">
      <table className="w-full min-w-205 text-left text-sm">
        <thead>
          <tr className="border-b border-rule text-xs text-muted">
            <th className={`${head} pl-4`}>Symbol</th>
            <th className={head}>Side</th>
            <th className={head}>Opened</th>
            <th className={`${head} text-right`}>Entry</th>
            <th className={`${head} text-right`}>Exit</th>
            <th className={head}>Strategy</th>
            <th className={`${head} text-right`}>P&amp;L</th>
            <th className={`${head} pr-4 text-right`}>R</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr
              key={t.id}
              onClick={() => router.push(`/trades/${t.id}`)}
              className="cursor-pointer border-b border-rule last:border-0 hover:bg-page/60"
            >
              <td className={`border-l-[3px] py-3 pl-4 pr-3 ${edge(t)}`}>
                <Link
                  href={`/trades/${t.id}`}
                  className="font-semibold text-ink"
                >
                  {t.symbol}
                </Link>
                <div className="text-xs capitalize text-muted">{t.market}</div>
              </td>
              <td className="px-3 py-3 text-muted">
                {t.direction === "long" ? "▲ Long" : "▼ Short"}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-muted">
                {formatDate(t.openedAt)}
              </td>
              <td className="px-3 py-3 text-right">
                {formatPrice(t.entryPrice)}
              </td>
              <td className="px-3 py-3 text-right">
                {t.exitPrice === null ? (
                  <span className="text-muted">-</span>
                ) : (
                  formatPrice(t.exitPrice)
                )}
              </td>
              <td className="px-3 py-3 text-muted">{t.strategy ?? "-"}</td>
              <td
                className={`px-3 py-3 text-right font-semibold ${
                  t.pnl === null ? "text-muted" : pnlColor(t.pnl)
                }`}
              >
                {t.pnl === null ? "Open" : formatMoney(t.pnl, currency, true)}
              </td>
              <td
                className={`py-3 pl-3 pr-4 text-right ${
                  t.rMultiple === null ? "text-muted" : pnlColor(t.rMultiple)
                }`}
              >
                {t.rMultiple === null ? "-" : formatR(t.rMultiple)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
