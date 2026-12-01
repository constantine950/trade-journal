"use client";

export type StatusFilter = "" | "open" | "closed";

const OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];

interface Props {
  status: StatusFilter;
  symbol: string;
  onStatus: (s: StatusFilter) => void;
  onSymbol: (s: string) => void;
}

export function TradeFilters({ status, symbol, onStatus, onSymbol }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Filter by status"
        className="inline-flex rounded-md border border-rule bg-panel p-0.5"
      >
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={status === o.value}
            onClick={() => onStatus(o.value)}
            className={`rounded px-3 py-1.5 text-sm font-medium ${
              status === o.value
                ? "bg-ink text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <input
        aria-label="Filter by symbol"
        className="w-48 rounded-md border border-rule bg-panel px-3 py-2 text-sm text-ink placeholder:text-muted"
        placeholder="Symbol, e.g. EURUSD"
        value={symbol}
        onChange={(e) => onSymbol(e.target.value)}
      />
    </div>
  );
}
