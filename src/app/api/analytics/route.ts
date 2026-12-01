import { NextResponse } from "next/server";
import { z } from "zod";
import { getDefaultAccount } from "@/lib/accounts";
import { computeAnalytics } from "@/lib/analytics";
import { listTrades } from "@/lib/trades";
import { apiError } from "@/lib/utils";

const query = z.object({ symbol: z.string().max(20).optional() });

export async function GET(req: Request) {
  try {
    const { symbol } = query.parse(
      Object.fromEntries(new URL(req.url).searchParams),
    );
    const account = await getDefaultAccount();
    const trades = await listTrades({
      status: "closed",
      symbol,
      limit: 5000,
      offset: 0,
    });
    return NextResponse.json({
      account,
      analytics: computeAnalytics(trades, account.startingBalance),
    });
  } catch (e) {
    return apiError(e);
  }
}
