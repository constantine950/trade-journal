"use client";

export type StatusFilter = "" | "open" | "closed";

interface Props {
  status: StatusFilter;
  symbol: string;
  onStatus: (s: StatusFilter) => void;
  onSymbol: (s: string) => void;
}

export function TradeFilters({ status, symbol, onStatus, onSymbol }: Props) {
  const box = "rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      <select
        className={box}
        value={status}
        onChange={(e) => onStatus(e.target.value as StatusFilter)}
      >
        <option value="">All trades</option>
        <option value="open">Open</option>
        <option value="closed">Closed</option>
      </select>
      <input
        className={box}
        placeholder="Symbol, e.g. EURUSD"
        value={symbol}
        onChange={(e) => onSymbol(e.target.value)}
      />
    </div>
  );
}
