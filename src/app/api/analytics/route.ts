import { NextResponse } from "next/server";
import { z } from "zod";
import { getDefaultAccount } from "@/lib/accounts";
import { windowAnalytics } from "@/lib/analytics/period";
import { listTrades } from "@/lib/trades";
import { apiError } from "@/lib/utils";

const query = z.object({
  symbol: z.string().max(20).optional(),
  from: z.coerce.date().optional(), // included
  to: z.coerce.date().optional(), // not included
});

export async function GET(req: Request) {
  try {
    const { symbol, from, to } = query.parse(
      Object.fromEntries(new URL(req.url).searchParams),
    );
    const account = await getDefaultAccount();
    // Always load ALL closed trades: earlier ones decide your balance at the start of the period.
    const trades = await listTrades({
      status: "closed",
      limit: 5000,
      offset: 0,
    });
    return NextResponse.json({
      account,
      analytics: windowAnalytics(trades, account.startingBalance, {
        from,
        to,
        symbol,
      }),
    });
  } catch (e) {
    return apiError(e);
  }
}
