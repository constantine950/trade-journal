import type { ReactNode } from "react";

export function StatStrip({
  children,
  className = "grid-cols-2 sm:grid-cols-3",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-px overflow-hidden rounded-md border border-rule bg-rule ${className}`}
    >
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  tone = "text-ink",
  note,
}: {
  label: string;
  value: ReactNode;
  tone?: string;
  note?: ReactNode;
}) {
  return (
    <div className="bg-panel p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</div>
      {note && <div className="mt-1 text-xs text-muted">{note}</div>}
    </div>
  );
}
