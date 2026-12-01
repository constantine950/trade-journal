"use client";

import Link from "next/link";
import { useState } from "react";
import {
  TradeFilters,
  type StatusFilter,
} from "@/components/trades/TradeFilters";
import { TradeTable } from "@/components/trades/TradeTable";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { formatMoney, pnlColor } from "@/lib/format";
import type { Account } from "@/types/account";
import type { Trade } from "@/types/trade";

export default function TradesPage() {
  const [status, setStatus] = useState<StatusFilter>("");
  const [symbol, setSymbol] = useState("");
  const debouncedSymbol = useDebounced(symbol.trim());

  const params = new URLSearchParams({ limit: "200" });
  if (status) params.set("status", status);
  if (debouncedSymbol) params.set("symbol", debouncedSymbol);

  const trades = useApi<{ trades: Trade[] }>(`/api/trades?${params}`);
  const account = useApi<{ account: Account }>("/api/account");
  const currency = account.data?.account.currency ?? "USD";

  const list = trades.data?.trades ?? [];
  const closed = list.filter((t) => t.status === "closed");
  const net =
    Math.round(closed.reduce((sum, t) => sum + (t.pnl ?? 0), 0) * 100) / 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Trades</h1>
        <Link
          href="/trades/new"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
        >
          + New trade
        </Link>
      </div>

      <TradeFilters
        status={status}
        symbol={symbol}
        onStatus={setStatus}
        onSymbol={setSymbol}
      />

      {trades.error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {trades.error}
        </p>
      )}

      {trades.loading && <p className="text-sm text-neutral-500">Loading...</p>}

      {trades.data && (
        <>
          <p className="text-sm text-neutral-600">
            {list.length} {list.length === 1 ? "trade" : "trades"} ·{" "}
            {list.length - closed.length} open · net P&amp;L{" "}
            <span className={`font-medium ${pnlColor(net)}`}>
              {formatMoney(net, currency, true)}
            </span>
          </p>
          <TradeTable trades={list} currency={currency} />
        </>
      )}
    </div>
  );
}
