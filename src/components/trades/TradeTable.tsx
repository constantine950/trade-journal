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
      <div className="rounded-xl bg-white p-6 text-center text-sm text-neutral-500 shadow">
        No trades here yet.{" "}
        <Link href="/trades/new" className="underline">
          Log one
        </Link>
        .
      </div>
    );
  }

  const th = "px-4 py-3 font-medium";

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b text-xs uppercase text-neutral-500">
          <tr>
            <th className={th}>Opened</th>
            <th className={th}>Symbol</th>
            <th className={th}>Side</th>
            <th className={th}>Entry</th>
            <th className={th}>Exit</th>
            <th className={`${th} text-right`}>P&amp;L</th>
            <th className={`${th} text-right`}>R</th>
            <th className={th}>Strategy</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr
              key={t.id}
              onClick={() => router.push(`/trades/${t.id}`)}
              className="cursor-pointer border-b last:border-0 hover:bg-neutral-50"
            >
              <td className="whitespace-nowrap px-4 py-3 text-neutral-600">
                {formatDate(t.openedAt)}
              </td>
              <td className="px-4 py-3 font-medium">
                <Link href={`/trades/${t.id}`}>{t.symbol}</Link>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${
                    t.direction === "long"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {t.direction}
                </span>
              </td>
              <td className="px-4 py-3">{formatPrice(t.entryPrice)}</td>
              <td className="px-4 py-3">
                {t.exitPrice === null ? "-" : formatPrice(t.exitPrice)}
              </td>
              <td
                className={`px-4 py-3 text-right font-medium ${t.pnl === null ? "" : pnlColor(t.pnl)}`}
              >
                {t.pnl === null ? (
                  <span className="text-neutral-400">open</span>
                ) : (
                  formatMoney(t.pnl, currency, true)
                )}
              </td>
              <td
                className={`px-4 py-3 text-right ${t.rMultiple === null ? "text-neutral-400" : pnlColor(t.rMultiple)}`}
              >
                {t.rMultiple === null ? "-" : formatR(t.rMultiple)}
              </td>
              <td className="px-4 py-3 text-neutral-600">
                {t.strategy ?? "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
