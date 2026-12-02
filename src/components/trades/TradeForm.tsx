"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card, ErrorNote } from "@/components/ui/Card";
import { Field, inputClass } from "@/components/ui/Input";
import { useIsClient } from "@/hooks/useIsClient";
import { api } from "@/lib/client";
import { toLocalInput } from "@/lib/format";
import type { Direction, Market, Trade } from "@/types/trade";

const text = (n: number | null | undefined) => (n == null ? "" : String(n));

// "" means "not filled in". Anything that isn't a number comes back as NaN.
const num = (v: string): number | undefined =>
  v.trim() === "" ? undefined : Number(v);

const LABELS: Record<string, string> = {
  entryPrice: "Entry price",
  stopLoss: "Stop loss",
  takeProfit: "Take profit",
  size: "Size",
  riskAmount: "Risk amount",
  fees: "Fees",
  exitPrice: "Exit price",
  pnl: "P&L",
};

interface Props {
  trade?: Trade; // present = editing
  startClosed?: boolean; // open the "closed" section straight away
  onSaved?: (trade: Trade) => void;
  onCancel?: () => void;
}

export function TradeForm(props: Props) {
  // "Now" and your timezone only exist in the browser, so render there only.
  const isClient = useIsClient();
  if (!isClient) {
    return <Card className="p-6 text-sm text-muted">Loading...</Card>;
  }
  return <TradeFormInner {...props} />;
}

function TradeFormInner({
  trade,
  startClosed = false,
  onSaved,
  onCancel,
}: Props) {
  const router = useRouter();
  const [f, setF] = useState({
    market: (trade?.market ?? "forex") as Market,
    symbol: trade?.symbol ?? "",
    direction: (trade?.direction ?? "long") as Direction,
    entryPrice: text(trade?.entryPrice),
    stopLoss: text(trade?.stopLoss),
    takeProfit: text(trade?.takeProfit),
    size: text(trade?.size),
    riskAmount: text(trade?.riskAmount),
    fees: trade ? text(trade.fees) : "",
    openedAt: toLocalInput(trade?.openedAt ?? new Date().toISOString()),
    closed: trade ? trade.status === "closed" || startClosed : startClosed,
    exitPrice: text(trade?.exitPrice),
    closedAt: toLocalInput(trade?.closedAt ?? new Date().toISOString()),
    pnl: text(trade?.pnl),
    strategy: trade?.strategy ?? "",
    tags: trade?.tags.join(", ") ?? "",
    notes: trade?.notes ?? "",
    screenshotUrl: trade?.screenshotUrl ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) =>
    setF((p) => ({ ...p, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const n = {
      entryPrice: num(f.entryPrice),
      stopLoss: num(f.stopLoss),
      takeProfit: num(f.takeProfit),
      size: num(f.size),
      riskAmount: num(f.riskAmount),
      fees: num(f.fees),
      exitPrice: num(f.exitPrice),
      pnl: num(f.pnl),
    };
    for (const [key, v] of Object.entries(n)) {
      if (v !== undefined && Number.isNaN(v))
        return setError(`${LABELS[key]} must be a number`);
    }
    if (!f.symbol.trim()) return setError("Symbol is required");
    if (n.entryPrice === undefined) return setError("Entry price is required");
    if (n.size === undefined) return setError("Size is required");
    if (Number.isNaN(Date.parse(f.openedAt)))
      return setError("Opened time is required");
    if (f.closed) {
      if (
        n.exitPrice === undefined ||
        n.pnl === undefined ||
        Number.isNaN(Date.parse(f.closedAt))
      ) {
        return setError(
          "A closed trade needs an exit price, a closed time and the P&L",
        );
      }
    }

    const body = {
      market: f.market,
      symbol: f.symbol,
      direction: f.direction,
      entryPrice: n.entryPrice,
      stopLoss: n.stopLoss,
      takeProfit: n.takeProfit,
      size: n.size,
      riskAmount: n.riskAmount,
      fees: n.fees ?? 0,
      openedAt: new Date(f.openedAt).toISOString(),
      exitPrice: f.closed ? n.exitPrice : undefined,
      closedAt: f.closed ? new Date(f.closedAt).toISOString() : undefined,
      pnl: f.closed ? n.pnl : undefined,
      strategy: f.strategy.trim() || undefined,
      tags: f.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: f.notes.trim() || undefined,
      screenshotUrl: f.screenshotUrl.trim() || undefined,
    };

    setSaving(true);
    try {
      const res = await api<{ trade: Trade }>(
        trade ? `/api/trades/${trade.id}` : "/api/trades",
        {
          method: trade ? "PUT" : "POST",
          body: JSON.stringify(body),
        },
      );
      if (onSaved) onSaved(res.trade);
      else router.push(`/trades/${res.trade.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Card className="grid gap-4 p-5 sm:grid-cols-3">
        <Field label="Market">
          <select
            className={inputClass}
            value={f.market}
            onChange={(e) => set("market", e.target.value as Market)}
          >
            <option value="forex">Forex</option>
            <option value="crypto">Crypto</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Symbol" hint="EURUSD, BTCUSDT...">
          <input
            className={inputClass}
            value={f.symbol}
            onChange={(e) => set("symbol", e.target.value)}
          />
        </Field>
        <div>
          <span className="mb-1 block text-sm font-medium text-ink">
            Direction
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(["long", "short"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={f.direction === d}
                onClick={() => set("direction", d)}
                className={`rounded-md border px-3 py-2 text-sm font-medium ${
                  f.direction === d
                    ? "border-ink bg-ink text-white"
                    : "border-rule bg-panel text-ink hover:bg-page"
                }`}
              >
                {d === "long" ? "▲ Long" : "▼ Short"}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="grid gap-4 p-5 sm:grid-cols-3">
        <Field label="Entry price">
          <input
            className={inputClass}
            inputMode="decimal"
            value={f.entryPrice}
            onChange={(e) => set("entryPrice", e.target.value)}
          />
        </Field>
        <Field label="Stop loss" hint="Optional">
          <input
            className={inputClass}
            inputMode="decimal"
            value={f.stopLoss}
            onChange={(e) => set("stopLoss", e.target.value)}
          />
        </Field>
        <Field label="Take profit" hint="Optional">
          <input
            className={inputClass}
            inputMode="decimal"
            value={f.takeProfit}
            onChange={(e) => set("takeProfit", e.target.value)}
          />
        </Field>
        <Field label="Size" hint="Lots or coins">
          <input
            className={inputClass}
            inputMode="decimal"
            value={f.size}
            onChange={(e) => set("size", e.target.value)}
          />
        </Field>
        <Field
          label="Risk amount"
          hint="What you'd lose if the stop hit. Needed for R."
        >
          <input
            className={inputClass}
            inputMode="decimal"
            value={f.riskAmount}
            onChange={(e) => set("riskAmount", e.target.value)}
          />
        </Field>
        <Field label="Opened at" hint="Your local time">
          <input
            className={inputClass}
            type="datetime-local"
            value={f.openedAt}
            onChange={(e) => set("openedAt", e.target.value)}
          />
        </Field>
      </Card>

      <Card className="space-y-4 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            className="accent-ink"
            checked={f.closed}
            onChange={(e) => set("closed", e.target.checked)}
          />
          This trade is closed
        </label>
        {f.closed && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Exit price">
              <input
                className={inputClass}
                inputMode="decimal"
                value={f.exitPrice}
                onChange={(e) => set("exitPrice", e.target.value)}
              />
            </Field>
            <Field label="Closed at" hint="Your local time">
              <input
                className={inputClass}
                type="datetime-local"
                value={f.closedAt}
                onChange={(e) => set("closedAt", e.target.value)}
              />
            </Field>
            <Field
              label="P&L"
              hint="Net result after fees, from your broker. Negative for a loss."
            >
              <input
                className={inputClass}
                inputMode="decimal"
                value={f.pnl}
                onChange={(e) => set("pnl", e.target.value)}
              />
            </Field>
            <Field
              label="Fees"
              hint="For your records. Already inside the P&L."
            >
              <input
                className={inputClass}
                inputMode="decimal"
                value={f.fees}
                onChange={(e) => set("fees", e.target.value)}
              />
            </Field>
          </div>
        )}
      </Card>

      <Card className="grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Strategy">
          <input
            className={inputClass}
            value={f.strategy}
            onChange={(e) => set("strategy", e.target.value)}
            placeholder="Breakout, Pullback..."
          />
        </Field>
        <Field label="Tags" hint="Separate with commas">
          <input
            className={inputClass}
            value={f.tags}
            onChange={(e) => set("tags", e.target.value)}
            placeholder="london, trend"
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <textarea
              className={inputClass}
              rows={4}
              value={f.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Why you took it, how you felt, what you'd change"
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field
            label="Screenshot link"
            hint="Paste a link to your chart screenshot"
          >
            <input
              className={inputClass}
              type="url"
              value={f.screenshotUrl}
              onChange={(e) => set("screenshotUrl", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : trade ? "Save changes" : "Save trade"}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
