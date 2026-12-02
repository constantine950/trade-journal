import { formatMoney, formatPercent, formatR, pnlColor } from "@/lib/format";
import type { GroupStats } from "@/types/analytics";

interface Props {
  title: string;
  nameLabel: string;
  rows: GroupStats[];
  currency: string;
  note?: string;
}

export function BreakdownTable({
  title,
  nameLabel,
  rows,
  currency,
  note,
}: Props) {
  if (rows.length === 0) return null;

  // Bars are scaled against the biggest result in this table.
  const maxAbs = Math.max(...rows.map((r) => Math.abs(r.totalPnl)), 1);
  const head = "px-3 py-2.5 font-medium";

  return (
    <section>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {note && <p className="mb-2 text-xs text-muted">{note}</p>}
      <div
        className={`overflow-x-auto rounded-md border border-rule bg-panel ${note ? "" : "mt-2"}`}
      >
        <table className="w-full min-w-120 text-left text-sm">
          <thead>
            <tr className="border-b border-rule text-xs text-muted">
              <th className={`${head} pl-4`}>{nameLabel}</th>
              <th className={`${head} text-right`}>Trades</th>
              <th className={`${head} text-right`}>Win rate</th>
              <th className={`${head} text-right`}>Avg R</th>
              <th className={`${head} pr-4 text-right`}>P&amp;L</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-rule last:border-0">
                <td
                  className={`border-l-[3px] py-3 pl-4 pr-3 font-medium capitalize ${
                    r.totalPnl > 0
                      ? "border-gain"
                      : r.totalPnl < 0
                        ? "border-loss"
                        : "border-rule"
                  }`}
                >
                  {r.key}
                </td>
                <td className="px-3 py-3 text-right">{r.trades}</td>
                <td className="px-3 py-3 text-right">
                  {r.winRate === null ? "-" : formatPercent(r.winRate)}
                </td>
                <td
                  className={`px-3 py-3 text-right ${r.avgR === null ? "text-muted" : pnlColor(r.avgR)}`}
                >
                  {r.avgR === null ? "-" : formatR(r.avgR)}
                </td>
                <td className="py-3 pl-3 pr-4">
                  <div className="flex items-center justify-end gap-3">
                    <span className="hidden h-1.5 w-20 rounded-full bg-page sm:block">
                      <span
                        className={`block h-full rounded-full ${r.totalPnl >= 0 ? "bg-gain" : "bg-loss"}`}
                        style={{
                          width: `${(Math.abs(r.totalPnl) / maxAbs) * 100}%`,
                        }}
                      />
                    </span>
                    <span
                      className={`w-24 text-right font-semibold ${pnlColor(r.totalPnl)}`}
                    >
                      {formatMoney(r.totalPnl, currency, true)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
