"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { TradeForm } from "@/components/trades/TradeForm";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/client";
import {
  formatDate,
  formatDuration,
  formatMoney,
  formatPrice,
  formatR,
  pnlColor,
} from "@/lib/format";
import type { Account } from "@/types/account";
import type { Trade } from "@/types/trade";

export default function TradeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const trade = useApi<{ trade: Trade }>(`/api/trades/${id}`);
  const account = useApi<{ account: Account }>("/api/account");
  const [mode, setMode] = useState<"view" | "edit" | "close">("view");
  const [error, setError] = useState<string | null>(null);

  const currency = account.data?.account.currency ?? "USD";

  if (trade.loading)
    return <p className="text-sm text-neutral-500">Loading...</p>;
  if (trade.error || !trade.data) {
    return (
      <div className="space-y-3">
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {trade.error ?? "Trade not found"}
        </p>
        <Link href="/trades" className="text-sm underline">
          Back to trades
        </Link>
      </div>
    );
  }

  const t = trade.data.trade;

  async function remove() {
    if (!confirm("Delete this trade? This can't be undone.")) return;
    try {
      await api(`/api/trades/${id}`, { method: "DELETE" });
      router.push("/trades");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (mode !== "view") {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-2xl font-bold">
          {mode === "close" ? "Close" : "Edit"} {t.symbol}
        </h1>
        <TradeForm
          trade={t}
          startClosed={mode === "close"}
          onSaved={() => {
            trade.reload();
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      </div>
    );
  }

  // Planned reward:risk, from where you set the stop and the target.
  const plannedRR =
    t.stopLoss !== null && t.takeProfit !== null && t.entryPrice !== t.stopLoss
      ? Math.abs(t.takeProfit - t.entryPrice) /
        Math.abs(t.entryPrice - t.stopLoss)
      : null;

  const details: [string, string][] = [
    ["Market", t.market],
    ["Entry", formatPrice(t.entryPrice)],
    ["Exit", t.exitPrice === null ? "-" : formatPrice(t.exitPrice)],
    ["Stop loss", t.stopLoss === null ? "-" : formatPrice(t.stopLoss)],
    ["Take profit", t.takeProfit === null ? "-" : formatPrice(t.takeProfit)],
    [
      "Planned reward:risk",
      plannedRR === null ? "-" : `${plannedRR.toFixed(2)} : 1`,
    ],
    ["Size", formatPrice(t.size)],
    [
      "Risk amount",
      t.riskAmount === null ? "-" : formatMoney(t.riskAmount, currency),
    ],
    ["Fees", formatMoney(t.fees, currency)],
    ["Opened", formatDate(t.openedAt)],
    ["Closed", t.closedAt ? formatDate(t.closedAt) : "-"],
    ["Strategy", t.strategy ?? "-"],
  ];

  const card = "rounded-xl bg-white p-4 shadow";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/trades" className="text-sm text-neutral-500 underline">
            Trades
          </Link>
          <h1 className="text-2xl font-bold">{t.symbol}</h1>
          <span
            className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${
              t.direction === "long"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {t.direction}
          </span>
          <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs font-medium capitalize">
            {t.status}
          </span>
        </div>
        <div className="flex gap-2 text-sm">
          {t.status === "open" && (
            <button
              onClick={() => setMode("close")}
              className="rounded-lg bg-black px-4 py-2 font-medium text-white"
            >
              Close this trade
            </button>
          )}
          <button
            onClick={() => setMode("edit")}
            className="rounded-lg bg-white px-4 py-2 font-medium shadow"
          >
            Edit
          </button>
          <button
            onClick={remove}
            className="rounded-lg bg-white px-4 py-2 font-medium text-red-600 shadow"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}>
          <div className="text-xs text-neutral-500">P&amp;L</div>
          <div
            className={`text-2xl font-bold ${t.pnl === null ? "text-neutral-400" : pnlColor(t.pnl)}`}
          >
            {t.pnl === null ? "Open" : formatMoney(t.pnl, currency, true)}
          </div>
        </div>
        <div className={card}>
          <div className="text-xs text-neutral-500">Result in R</div>
          <div
            className={`text-2xl font-bold ${t.rMultiple === null ? "text-neutral-400" : pnlColor(t.rMultiple)}`}
          >
            {t.rMultiple === null ? "-" : formatR(t.rMultiple)}
          </div>
          {t.status === "closed" && t.rMultiple === null && (
            <div className="mt-1 text-xs text-neutral-500">
              Add a risk amount to see this
            </div>
          )}
        </div>
        <div className={card}>
          <div className="text-xs text-neutral-500">
            {t.closedAt ? "Held for" : "Open since"}
          </div>
          <div className="text-2xl font-bold">
            {t.closedAt
              ? formatDuration(t.openedAt, t.closedAt)
              : formatDate(t.openedAt)}
          </div>
        </div>
      </div>

      <div className={card}>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-neutral-500">{label}</dt>
              <dd className="font-medium capitalize-first">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {t.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {t.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-neutral-200 px-3 py-1 text-xs"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {t.notes && (
        <div className={card}>
          <div className="mb-1 text-xs text-neutral-500">Notes</div>
          <p className="whitespace-pre-wrap text-sm">{t.notes}</p>
        </div>
      )}

      {t.screenshotUrl && (
        <a
          href={t.screenshotUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm underline"
        >
          Open chart screenshot
        </a>
      )}
    </div>
  );
}
