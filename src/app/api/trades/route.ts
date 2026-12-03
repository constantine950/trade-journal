import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/lib/auth";
import { createTrade, listTrades } from "@/lib/trades";
import { apiError } from "@/lib/utils";
import { tradeInput } from "@/lib/validators";

const listQuery = z.object({
  status: z.enum(["open", "closed"]).optional(),
  symbol: z.string().max(20).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export async function GET(req: Request) {
  try {
    const { account } = await requireAccount();
    const q = listQuery.parse(
      Object.fromEntries(new URL(req.url).searchParams),
    );
    return NextResponse.json({ trades: await listTrades(account.id, q) });
  } catch (e) {
    return apiError(e);
  }
}

export async function POST(req: Request) {
  try {
    const { account } = await requireAccount();
    const input = tradeInput.parse(await req.json());
    return NextResponse.json(
      { trade: await createTrade(account.id, input) },
      { status: 201 },
    );
  } catch (e) {
    return apiError(e);
  }
}
