import { z } from "zod";

const price = z.number().positive();

export const tradeInput = z
  .object({
    market: z.enum(["forex", "crypto", "other"]),
    symbol: z
      .string()
      .trim()
      .min(1)
      .max(20)
      .transform((s) => s.toUpperCase()),
    direction: z.enum(["long", "short"]),
    entryPrice: price,
    exitPrice: price.optional(),
    stopLoss: price.optional(),
    takeProfit: price.optional(),
    size: price,
    riskAmount: z.number().positive().optional(),
    fees: z.number().min(0).default(0),
    pnl: z.number().optional(),
    openedAt: z.coerce.date(),
    closedAt: z.coerce.date().optional(),
    strategy: z.string().trim().max(60).optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
    notes: z.string().max(5000).optional(),
    screenshotUrl: z.string().url().max(500).optional(),
  })
  .superRefine((t, ctx) => {
    const bad = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    // Closed = exit price + close time + P&L, all together.
    const closedFields = [t.exitPrice, t.closedAt, t.pnl].filter(
      (v) => v !== undefined,
    ).length;
    if (closedFields !== 0 && closedFields !== 3) {
      bad(
        "exitPrice",
        "A closed trade needs exit price, closed time and P&L together",
      );
    }

    if (t.closedAt && t.closedAt < t.openedAt) {
      bad("closedAt", "Closed time can't be before the opened time");
    }

    // Catches the classic typo: a stop on the wrong side of your entry.
    const long = t.direction === "long";
    if (
      t.stopLoss !== undefined &&
      (long ? t.stopLoss >= t.entryPrice : t.stopLoss <= t.entryPrice)
    ) {
      bad(
        "stopLoss",
        long
          ? "Stop loss must be below entry for a long"
          : "Stop loss must be above entry for a short",
      );
    }
    if (
      t.takeProfit !== undefined &&
      (long ? t.takeProfit <= t.entryPrice : t.takeProfit >= t.entryPrice)
    ) {
      bad(
        "takeProfit",
        long
          ? "Take profit must be above entry for a long"
          : "Take profit must be below entry for a short",
      );
    }
  });

export type TradeInput = z.infer<typeof tradeInput>;
