export type PeriodId = "all" | "month" | "last-month" | "30d" | "year";

export const PERIODS: { id: PeriodId; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "month", label: "This month" },
  { id: "last-month", label: "Last month" },
  { id: "30d", label: "Last 30 days" },
  { id: "year", label: "This year" },
];

// Every boundary is a local midnight, so the result is the same all day long.
// That matters: the analytics page reloads whenever this value changes.
export function periodRange(id: PeriodId): { from?: string; to?: string } {
  if (id === "all") return {};
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  switch (id) {
    case "month":
      return { from: new Date(y, m, 1).toISOString() };
    case "last-month":
      return {
        from: new Date(y, m - 1, 1).toISOString(),
        to: new Date(y, m, 1).toISOString(),
      };
    case "30d":
      return { from: new Date(y, m, d - 29).toISOString() }; // today plus the 29 days before it
    case "year":
      return { from: new Date(y, 0, 1).toISOString() };
  }
}
