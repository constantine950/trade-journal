"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { TradeForm } from "@/components/trades/TradeForm";
import { Button } from "@/components/ui/Button";
import { Card, ErrorNote } from "@/components/ui/Card";
import { Stat, StatStrip } from "@/components/ui/Stat";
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

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function TradeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const trade = useApi<{ trade: Trade }>(`/api/trades/${id}`);
  const account = useApi<{ account: Account }>("/api/account");
  const [mode, setMode] = useState<"view" | "edit" | "close">("view");
  const [error, setError] = useState<string | null>(null);

  const currency = account.data?.account.currency ?? "USD";

  if (trade.loading) return <p className="text-sm text-muted">Loading...</p>;
  if (trade.error || !trade.data) {
    return (
      <div className="space-y-3">
        <ErrorNote>{trade.error ?? "Trade not found"}</ErrorNote>
        <Link
          href="/trades"
          className="text-sm font-medium text-accent underline"
        >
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
        <h1 className="mb-4 text-2xl font-semibold text-ink">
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
    ["Market", cap(t.market)],
    ["Entry", formatPrice(t.entryPrice)],
    ["Exit", t.exitPrice === null ? "-" : formatPrice(t.exitPrice)],
    ["Stop loss", t.stopLoss === null ? "-" : formatPrice(t.stopLoss)],
    ["Take profit", t.takeProfit === null ? "-" : formatPrice(t.takeProfit)],
    [
      "Planned reward to risk",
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/trades"
            className="text-sm font-medium text-accent underline"
          >
            Trades
          </Link>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-semibold text-ink">{t.symbol}</h1>
            <span className="text-sm text-muted">
              {t.direction === "long" ? "▲ Long" : "▼ Short"}
            </span>
            <span
              className={`text-sm font-medium ${t.status === "open" ? "text-accent" : "text-muted"}`}
            >
              {cap(t.status)}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {t.status === "open" && (
            <Button onClick={() => setMode("close")}>Close trade</Button>
          )}
          <Button variant="secondary" onClick={() => setMode("edit")}>
            Edit
          </Button>
          <Button variant="danger" onClick={remove}>
            Delete
          </Button>
        </div>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      <StatStrip className="grid-cols-3">
        <Stat
          label="P&L"
          value={t.pnl === null ? "Open" : formatMoney(t.pnl, currency, true)}
          tone={t.pnl === null ? "text-muted" : pnlColor(t.pnl)}
        />
        <Stat
          label="Result in R"
          value={t.rMultiple === null ? "-" : formatR(t.rMultiple)}
          tone={t.rMultiple === null ? "text-muted" : pnlColor(t.rMultiple)}
          note={
            t.status === "closed" && t.rMultiple === null
              ? "Add a risk amount to see this"
              : undefined
          }
        />
        <Stat
          label={t.closedAt ? "Held for" : "Open since"}
          value={
            t.closedAt
              ? formatDuration(t.openedAt, t.closedAt)
              : formatDate(t.openedAt)
          }
        />
      </StatStrip>

      <Card className="p-5">
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {t.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {t.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-rule bg-panel px-3 py-1 text-xs text-ink"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {t.notes && (
        <Card className="p-5">
          <div className="mb-1 text-xs text-muted">Notes</div>
          <p className="whitespace-pre-wrap text-sm text-ink">{t.notes}</p>
        </Card>
      )}

      {t.screenshotUrl && (
        <a
          href={t.screenshotUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm font-medium text-accent underline"
        >
          Open chart screenshot
        </a>
      )}
    </div>
  );
}
