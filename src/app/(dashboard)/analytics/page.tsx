"use client";

import Link from "next/link";
import { useState } from "react";
import { BreakdownTable } from "@/components/charts/BreakdownTable";
import { EquityCurve } from "@/components/charts/EquityCurve";
import { Card, ErrorNote } from "@/components/ui/Card";
import { inputClass } from "@/components/ui/Input";
import { Stat, StatStrip } from "@/components/ui/Stat";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { formatMoney, formatPercent, formatR, pnlColor } from "@/lib/format";
import type { Account } from "@/types/account";
import type { Analytics } from "@/types/analytics";

export default function AnalyticsPage() {
  const [symbol, setSymbol] = useState("");
  const debounced = useDebounced(symbol.trim());
  const query = debounced ? `?symbol=${encodeURIComponent(debounced)}` : "";

  const res = useApi<{ account: Account; analytics: Analytics }>(
    `/api/analytics${query}`,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold text-ink">Analytics</h1>
        <input
          aria-label="Filter by symbol"
          className={`${inputClass} w-48 text-sm`}
          placeholder="Symbol, e.g. EURUSD"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
        />
      </div>

      {res.error && <ErrorNote>{res.error}</ErrorNote>}
      {res.loading && <p className="text-sm text-muted">Loading...</p>}
      {res.data && <Dashboard data={res.data} symbol={debounced} />}
    </div>
  );
}

function Dashboard({
  data,
  symbol,
}: {
  data: { account: Account; analytics: Analytics };
  symbol: string;
}) {
  const { account, analytics: a } = data;
  const cur = account.currency;
  const money = (n: number, signed = false) => formatMoney(n, cur, signed);

  if (a.tradeCount === 0) {
    return (
      <Card className="p-8 text-center text-sm text-muted">
        {symbol
          ? `No closed trades for ${symbol.toUpperCase()}.`
          : "No closed trades yet."}{" "}
        {!symbol && (
          <>
            Statistics appear once you close a trade.{" "}
            <Link
              href="/trades/new"
              className="font-medium text-accent underline"
            >
              Log a trade
            </Link>
          </>
        )}
      </Card>
    );
  }

  const { winLoss, risk, drawdown, streaks } = a;

  const streakText =
    streaks.current.type === "none"
      ? "Your last trade was breakeven."
      : `You're on a ${streaks.current.length}-trade ${
          streaks.current.type === "win" ? "winning" : "losing"
        } streak.`;

  return (
    <>
      {symbol && (
        <p className="text-sm text-muted">
          Showing {symbol.toUpperCase()} only. The curve still starts from your
          full starting balance, so it isn&apos;t your real account balance.
        </p>
      )}

      <StatStrip>
        <Stat
          label="Net P&L"
          value={money(risk.totalPnl, true)}
          tone={pnlColor(risk.totalPnl)}
          note={`Balance now ${money(a.endingBalance)}`}
        />
        <Stat
          label="Win rate"
          value={
            winLoss.winRate === null ? "-" : formatPercent(winLoss.winRate)
          }
          note={`${winLoss.wins} won, ${winLoss.losses} lost${
            winLoss.breakeven ? `, ${winLoss.breakeven} breakeven` : ""
          }`}
        />
        <Stat
          label="Profit factor"
          value={
            risk.profitFactor === null ? "-" : risk.profitFactor.toFixed(2)
          }
          tone={
            risk.profitFactor === null
              ? "text-ink"
              : risk.profitFactor >= 1
                ? "text-gain"
                : "text-loss"
          }
          note={
            risk.profitFactor === null
              ? "No losing trades yet"
              : `Won ${money(risk.grossProfit)}, lost ${money(risk.grossLoss)}`
          }
        />
        <Stat
          label="Expectancy per trade"
          value={risk.expectancy === null ? "-" : money(risk.expectancy, true)}
          tone={
            risk.expectancy === null ? "text-ink" : pnlColor(risk.expectancy)
          }
          note={
            risk.avgR === null
              ? "Add risk amounts to see this in R"
              : `${formatR(risk.avgR)} on average, from ${risk.rTrades} of ${a.tradeCount} trades`
          }
        />
        <Stat
          label="Payoff ratio"
          value={
            risk.payoffRatio === null
              ? "-"
              : `${risk.payoffRatio.toFixed(2)} : 1`
          }
          note={
            risk.avgWin === null || risk.avgLoss === null
              ? "Needs at least one win and one loss"
              : `Average win ${money(risk.avgWin)}, average loss ${money(risk.avgLoss)}`
          }
        />
        <Stat
          label="Max drawdown"
          value={money(drawdown.maxDrawdown)}
          tone={drawdown.maxDrawdown > 0 ? "text-loss" : "text-ink"}
          note={
            drawdown.maxDrawdownPct === null
              ? "Set a starting balance in Settings for a percentage"
              : `${formatPercent(drawdown.maxDrawdownPct, 1)} below your peak at the worst point`
          }
        />
      </StatStrip>

      <p className="text-sm text-muted">
        Longest winning streak {streaks.longestWin}, longest losing streak{" "}
        {streaks.longestLoss}. {streakText}
        {a.tradeCount < 30 &&
          ` These figures come from only ${a.tradeCount} closed ${
            a.tradeCount === 1 ? "trade" : "trades"
          }, so treat them as early signs. A handful of trades can swing every number here.`}
      </p>

      <section>
        <h2 className="mb-2 text-base font-semibold text-ink">Equity curve</h2>
        <Card className="p-4">
          <EquityCurve
            points={a.equity}
            startingBalance={a.startingBalance}
            currency={cur}
          />
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <BreakdownTable
          title="By session"
          nameLabel="Session"
          rows={a.bySession}
          currency={cur}
          note="By when the trade opened, in fixed UTC hours: Asia 00-07, London 07-12, overlap 12-16, New York 16-21."
        />
        <BreakdownTable
          title="By symbol"
          nameLabel="Symbol"
          rows={a.bySymbol}
          currency={cur}
        />
        <BreakdownTable
          title="By strategy"
          nameLabel="Strategy"
          rows={a.byStrategy}
          currency={cur}
        />
        <BreakdownTable
          title="By direction"
          nameLabel="Direction"
          rows={a.byDirection}
          currency={cur}
        />
      </div>
    </>
  );
}
