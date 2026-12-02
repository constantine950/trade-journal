"use client";

import { useState } from "react";
import { useElementWidth } from "@/hooks/useElementWidth";
import { formatDay, formatMoney, formatMoneyShort } from "@/lib/format";
import type { EquityPoint } from "@/types/analytics";

const HEIGHT = 280;
const PAD = { top: 12, right: 16, bottom: 30, left: 64 };

type Pt = { balance: number; pnl: number | null; at: string | null };

// Round-number axis labels (1000, 1200, 1400...) that cover the data.
function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    const d = Math.abs(min) * 0.05 || 1;
    min -= d;
    max += d;
  }
  const rough = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? 10 * mag;
  const start = Math.floor(min / step) * step;
  const n = Math.ceil((max - start) / step);
  return Array.from({ length: n + 1 }, (_, i) =>
    Number((start + i * step).toFixed(10)),
  );
}

interface Props {
  points: EquityPoint[];
  startingBalance: number;
  currency: string;
}

export function EquityCurve({ points, startingBalance, currency }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  // The line starts at your starting balance, then moves after each closed trade.
  const series: Pt[] = [
    { balance: startingBalance, pnl: null, at: null },
    ...points.map((p) => ({ balance: p.balance, pnl: p.pnl, at: p.closedAt })),
  ];
  const last = series.length - 1;

  const balances = series.map((p) => p.balance);
  const ticks = niceTicks(Math.min(...balances), Math.max(...balances));
  const dMin = ticks[0];
  const dMax = ticks[ticks.length - 1];

  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (last === 0 ? 0 : (i / last) * innerW);
  const y = (v: number) => PAD.top + (1 - (v - dMin) / (dMax - dMin)) * innerH;

  const path = series
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(p.balance).toFixed(1)}`,
    )
    .join(" ");

  const shown = series[hover ?? last];
  const readout =
    shown.at === null
      ? `Start: ${formatMoney(shown.balance, currency)}`
      : `${hover === null ? "Latest: " : ""}${formatDay(shown.at)}, balance ${formatMoney(
          shown.balance,
          currency,
        )} (trade ${formatMoney(shown.pnl ?? 0, currency, true)})`;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - PAD.left) / innerW) * last);
    setHover(Math.min(last, Math.max(0, i)));
  }

  return (
    <div>
      <p className="mb-2 h-5 text-sm text-muted">{readout}</p>

      <div ref={ref} className="w-full" style={{ minHeight: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Equity curve over ${points.length} closed trades, from ${formatMoney(
              startingBalance,
              currency,
            )} to ${formatMoney(series[last].balance, currency)}`}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
            className="block"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(t)}
                  y2={y(t)}
                  className="stroke-rule"
                />
                <text
                  x={PAD.left - 8}
                  y={y(t)}
                  dy={4}
                  textAnchor="end"
                  className="fill-muted text-[11px]"
                >
                  {formatMoneyShort(t, currency)}
                </text>
              </g>
            ))}

            {/* where you started: staying above this line means you're up */}
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(startingBalance)}
              y2={y(startingBalance)}
              strokeDasharray="4 4"
              className="stroke-muted"
            />

            <path
              d={path}
              className="fill-none stroke-ink"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {last <= 60 &&
              series.map(
                (p, i) =>
                  i > 0 && (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={y(p.balance)}
                      r={3}
                      className={
                        (p.pnl ?? 0) > 0
                          ? "fill-gain"
                          : (p.pnl ?? 0) < 0
                            ? "fill-loss"
                            : "fill-muted"
                      }
                    />
                  ),
              )}

            {hover !== null && (
              <>
                <line
                  x1={x(hover)}
                  x2={x(hover)}
                  y1={PAD.top}
                  y2={PAD.top + innerH}
                  className="stroke-muted"
                />
                <circle
                  cx={x(hover)}
                  cy={y(series[hover].balance)}
                  r={5}
                  className="fill-ink"
                />
              </>
            )}

            <text
              x={PAD.left}
              y={HEIGHT - 8}
              textAnchor="start"
              className="fill-muted text-[11px]"
            >
              {formatDay(points[0].closedAt)}
            </text>
            {points.length > 1 && (
              <text
                x={width - PAD.right}
                y={HEIGHT - 8}
                textAnchor="end"
                className="fill-muted text-[11px]"
              >
                {formatDay(points[points.length - 1].closedAt)}
              </text>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
