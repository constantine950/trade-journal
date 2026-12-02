const dateFmt = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});
const dayFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDay = (iso: string) => dayFmt.format(new Date(iso));

// Prices keep up to 8 decimals (crypto), but drop trailing zeros.
export const formatPrice = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 8 });

export function formatMoney(n: number, currency = "USD", signed = false) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      signDisplay: signed ? "exceptZero" : "auto",
    }).format(n);
  } catch {
    return n.toFixed(2); // unknown currency code
  }
}

// $1.2K, $15K: for chart axis labels where space is tight.
export function formatMoneyShort(n: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n);
  } catch {
    return String(n);
  }
}

// 0.6667 -> "67%"
export const formatPercent = (fraction: number, digits = 0) =>
  `${(fraction * 100).toFixed(digits)}%`;

export const formatR = (r: number) => `${r > 0 ? "+" : ""}${r}R`;

export const pnlColor = (n: number) =>
  n > 0 ? "text-gain" : n < 0 ? "text-loss" : "text-muted";

export function formatDuration(fromIso: string, toIso: string) {
  const mins = Math.max(
    0,
    Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60000),
  );
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h ${mins % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

// <input type="datetime-local"> wants "2026-11-03T09:15" in YOUR local time.
// (The database stores UTC; the browser does the conversion.)
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
