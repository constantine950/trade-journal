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

export function sessionOf(openedAtIso: string): Session {
  const h = new Date(openedAtIso).getUTCHours();
  if (h < 7) return "Asia";
  if (h < 12) return "London";
  if (h < 16) return "London/NY overlap";
  if (h < 21) return "New York";
  return "Off-hours";
}

export function statsBySession(trades: ClosedTrade[]): GroupStats[] {
  const groups = statsBy(trades, (t) => sessionOf(t.openedAt));
  return SESSION_ORDER.flatMap((s) => groups.filter((g) => g.key === s));
}
