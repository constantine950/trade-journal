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
  const openCount = list.length - closed.length;
  const net =
    Math.round(closed.reduce((sum, t) => sum + (t.pnl ?? 0), 0) * 100) / 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Trades</h1>
          {trades.data && (
            <p className="mt-1 text-sm text-muted">
              {closed.length === 0 ? (
                "No closed trades yet"
              ) : (
                <>
                  {closed.length} closed{" "}
                  {closed.length === 1 ? "trade" : "trades"}, net{" "}
                  <span className={`font-semibold ${pnlColor(net)}`}>
                    {formatMoney(net, currency, true)}
                  </span>
                </>
              )}
              {openCount > 0 && `, ${openCount} still open`}
            </p>
          )}
        </div>
        <Link
          href="/trades/new"
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90"
        >
          New trade
        </Link>
      </div>

      <TradeFilters
        status={status}
        symbol={symbol}
        onStatus={setStatus}
        onSymbol={setSymbol}
      />

      {trades.error && (
        <p className="rounded-md border border-loss/30 bg-loss/10 p-3 text-sm text-loss">
          {trades.error}
        </p>
      )}

      {trades.loading && <p className="text-sm text-muted">Loading...</p>}

      {trades.data && <TradeTable trades={list} currency={currency} />}
    </div>
  );
}
