import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/lib/auth";
import { deleteTrade, getTrade, updateTrade } from "@/lib/trades";
import { apiError } from "@/lib/utils";
import { tradeInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

const notFound = () =>
  NextResponse.json({ error: "Trade not found" }, { status: 404 });

// A malformed id would make Postgres throw, so check it first.
const idSchema = z.string().uuid();

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { account } = await requireAccount();
    const parsed = idSchema.safeParse((await params).id);
    if (!parsed.success) return notFound();
    const trade = await getTrade(account.id, parsed.data);
    return trade ? NextResponse.json({ trade }) : notFound();
  } catch (e) {
    return apiError(e);
  }
}

// Full replace. This is how you close an open trade: send it again with
// exitPrice, closedAt and pnl filled in.
export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { account } = await requireAccount();
    const parsed = idSchema.safeParse((await params).id);
    if (!parsed.success) return notFound();
    const input = tradeInput.parse(await req.json());
    const trade = await updateTrade(account.id, parsed.data, input);
    return trade ? NextResponse.json({ trade }) : notFound();
  } catch (e) {
    return apiError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { account } = await requireAccount();
    const parsed = idSchema.safeParse((await params).id);
    if (!parsed.success) return notFound();
    return (await deleteTrade(account.id, parsed.data))
      ? NextResponse.json({ ok: true })
      : notFound();
  } catch (e) {
    return apiError(e);
  }
}
