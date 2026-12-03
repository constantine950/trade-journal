import { NextResponse } from "next/server";
import { z } from "zod";
import { updateAccount } from "@/lib/accounts";
import { requireAccount } from "@/lib/auth";
import { apiError } from "@/lib/utils";

const accountInput = z.object({
  name: z.string().trim().min(1).max(60),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Use a 3-letter currency code, like USD")
    .transform((c) => c.toUpperCase()),
  startingBalance: z.number().min(0),
});

export async function GET(_req: Request) {
  try {
    const { account } = await requireAccount();
    return NextResponse.json({ account });
  } catch (e) {
    return apiError(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const { account } = await requireAccount();
    const input = accountInput.parse(await req.json());
    return NextResponse.json({
      account: await updateAccount(account.id, input),
    });
  } catch (e) {
    return apiError(e);
  }
}
