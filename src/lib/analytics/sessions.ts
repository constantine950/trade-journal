import type { ClosedTrade, GroupStats } from "../../types/analytics";
import { statsBy } from "./breakdown";

export type Session =
  | "Asia"
  | "London"
  | "London/NY overlap"
  | "New York"
  | "Off-hours";

export const SESSION_ORDER: Session[] = [
  "Asia",
  "London",
  "London/NY overlap",
  "New York",
  "Off-hours",
];

// Sessions are fixed UTC hour ranges. They're an approximation: real market hours
// shift by an hour when London and New York change their clocks.
//   Asia 00-07 | London 07-12 | overlap 12-16 | New York 16-21 | off-hours 21-24
export function sessionOf(openedAtIso: string): Session {
  const h = new Date(openedAtIso).getUTCHours();
  if (h < 7) return "Asia";
  if (h < 12) return "London";
  if (h < 16) return "London/NY overlap";
  if (h < 21) return "New York";
  return "Off-hours";
}

// Grouped by when the trade was OPENED, in the fixed order above, skipping empty ones.
export function statsBySession(trades: ClosedTrade[]): GroupStats[] {
  const groups = statsBy(trades, (t) => sessionOf(t.openedAt));
  return SESSION_ORDER.flatMap((s) => groups.filter((g) => g.key === s));
}
