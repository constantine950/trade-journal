import { NextResponse } from "next/server";
import { z } from "zod";
import { getDefaultAccount, updateAccount } from "@/lib/accounts";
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

// Takes the request so Next never treats this as a prebuilt page.
export async function GET(_req: Request) {
  try {
    return NextResponse.json({ account: await getDefaultAccount() });
  } catch (e) {
    return apiError(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const input = accountInput.parse(await req.json());
    return NextResponse.json({ account: await updateAccount(input) });
  } catch (e) {
    return apiError(e);
  }
}
