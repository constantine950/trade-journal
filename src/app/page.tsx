import type { Metadata } from "next";
import Link from "next/link";
import { EquityCurve } from "@/components/charts/EquityCurve";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatMoney, formatPercent, formatR, pnlColor } from "@/lib/format";
import {
  SAMPLE,
  SAMPLE_STARTING_BALANCE,
  SAMPLE_TRADES,
} from "@/lib/sampleData";

export const metadata: Metadata = {
  title: "Trade Journal: find out if your trading actually works",
  description:
    "Log your forex and crypto trades and see your win rate, average R, drawdown and equity curve.",
};

const rTotal =
  Math.round(
    SAMPLE_TRADES.reduce((sum, t) => sum + (t.rMultiple ?? 0), 0) * 10,
  ) / 10;

const EXAMPLES = [
  { symbol: "EURUSD", made: 100, risked: 50 },
  { symbol: "BTCUSDT", made: 100, risked: 400 },
];

const MEASURES: [string, string][] = [
  [
    "Win rate",
    "How often a trade makes money. A breakeven trade doesn't count as a win.",
  ],
  [
    "Average R",
    "Your average result per trade, measured in units of what you risked.",
  ],
  [
    "Profit factor",
    "Everything you won divided by everything you lost. Above 1.00 means you're ahead.",
  ],
  ["Expectancy", "What an average trade earns you, in money."],
  [
    "Max drawdown",
    "The biggest fall from a peak, so you know what you'd have had to sit through.",
  ],
  [
    "Equity curve",
    "Your balance after each closed trade, from the day you started.",
  ],
  [
    "Breakdowns",
    "Results by session, symbol, strategy and direction, so you can see where you make money and where you don't.",
  ],
  [
    "Date ranges",
    "This month, last month, the last 30 days or this year, each starting from your balance at that point.",
  ],
];

const CHECKS: [string, string][] = [
  [
    "Stops on the right side",
    "A stop above your entry on a long, or below it on a short, is rejected before it can skew a result.",
  ],
  [
    "Open or closed, never half",
    "A closed trade needs an exit price, a close time and a P&L together. Open trades stay out of every statistic until you close them.",
  ],
  [
    "Honest about small samples",
    "With fewer than 30 closed trades, the analytics page tells you the numbers are early signs, not conclusions.",
  ],
];

export default function LandingPage() {
  return (
    <>
      <header className="border-b border-rule bg-panel">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-base font-semibold text-ink">
            Trade Journal
          </span>
          <ButtonLink href="/trades">Open the journal</ButtonLink>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:py-20">
          <div>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Find out if your trading actually works.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink/80">
              Log each forex or crypto trade you take. Trade Journal turns the
              log into your win rate, average result in R, drawdown and equity
              curve, so you see what your results say instead of what you
              remember.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/trades/new">Log your first trade</ButtonLink>
              <a href="#measures" className={buttonClass("secondary")}>
                See what it measures
              </a>
            </div>
          </div>

          <Card className="p-4">
            <p className="mb-3 text-sm font-medium text-ink">
              Sample journal{" "}
              <span className="font-normal text-muted">
                (30 made-up trades)
              </span>
            </p>
            <EquityCurve
              points={SAMPLE.equity}
              startingBalance={SAMPLE_STARTING_BALANCE}
              currency="USD"
            />
            <p className="mt-3 border-t border-rule pt-3 text-sm text-ink/80">
              {SAMPLE.winLoss.wins} of {SAMPLE.winLoss.total} trades won (
              {formatPercent(SAMPLE.winLoss.winRate ?? 0)}), yet the account
              finished {rTotal}R ahead. Profit factor{" "}
              {SAMPLE.risk.profitFactor?.toFixed(2)}, deepest drawdown{" "}
              {formatPercent(SAMPLE.drawdown.maxDrawdownPct ?? 0, 1)}.
            </p>
          </Card>
        </section>

        {/* R explained */}
        <section className="border-t border-rule">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-balance text-2xl font-semibold tracking-tight text-ink">
                Measured in R, not just dollars
              </h2>
              <p className="mt-4 max-w-prose text-ink/80">
                R is how much you risked on a trade. Win $100 while risking $50
                and you made 2R. Win the same $100 while risking $400 and you
                made a quarter of one. The dollars match, the trades don&apos;t.
              </p>
              <p className="mt-3 max-w-prose text-ink/80">
                Counting in R lets you compare trades of any size, and it shows
                why a trader who wins under half their trades can still be well
                ahead.
              </p>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-90 text-left text-sm">
                <thead>
                  <tr className="border-b border-rule text-xs text-muted">
                    <th className="py-2.5 pl-4 pr-3 font-medium">Trade</th>
                    <th className="px-3 py-2.5 text-right font-medium">Made</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      Risked
                    </th>
                    <th className="py-2.5 pl-3 pr-4 text-right font-medium">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {EXAMPLES.map((e) => {
                    const r = e.made / e.risked;
                    return (
                      <tr
                        key={e.symbol}
                        className="border-b border-rule last:border-0"
                      >
                        <td className="border-l-[3px] border-gain py-3 pl-4 pr-3">
                          <span className="font-semibold text-ink">
                            {e.symbol}
                          </span>
                          <div className="text-xs text-muted">▲ Long</div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          {formatMoney(e.made, "USD")}
                        </td>
                        <td className="px-3 py-3 text-right">
                          {formatMoney(e.risked, "USD")}
                        </td>
                        <td
                          className={`py-3 pl-3 pr-4 text-right font-semibold ${pnlColor(r)}`}
                        >
                          {formatR(r)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          </div>
        </section>

        {/* What it works out */}
        <section id="measures" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-balance text-2xl font-semibold tracking-tight text-ink">
              What it works out for you
            </h2>
            <dl className="mt-6 divide-y divide-rule rounded-md border border-rule bg-panel">
              {MEASURES.map(([term, text]) => (
                <div
                  key={term}
                  className="grid gap-1 px-4 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <dt className="font-semibold text-ink">{term}</dt>
                  <dd className="text-ink/80">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Checks and limits */}
        <section className="border-t border-rule">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2">
            <div>
              <h2 className="text-balance text-2xl font-semibold tracking-tight text-ink">
                Checked as you log
              </h2>
              <ul className="mt-5 space-y-5">
                {CHECKS.map(([title, text]) => (
                  <li key={title}>
                    <div className="font-semibold text-ink">{title}</div>
                    <p className="mt-1 max-w-prose text-ink/80">{text}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-balance text-2xl font-semibold tracking-tight text-ink">
                What it doesn&apos;t do
              </h2>
              <p className="mt-5 max-w-prose text-ink/80">
                It doesn&apos;t connect to your broker or exchange. You enter
                each trade yourself, including the net P&amp;L from your
                statement, so the totals match what you actually received. It
                also won&apos;t give you signals or tell you what to trade. It
                only shows you what you did.
              </p>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="border-t border-rule bg-panel">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-12">
            <h2 className="text-balance text-2xl font-semibold tracking-tight text-ink">
              Log a trade and see where you stand.
            </h2>
            <ButtonLink href="/trades/new">Log your first trade</ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-6 text-sm text-muted">
          <span>Trade Journal</span>
          <Link href="/trades" className="font-medium text-accent underline">
            Open the journal
          </Link>
        </div>
      </footer>
    </>
  );
}
