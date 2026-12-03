import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { apiError } from "@/lib/utils";

export async function GET(_req: Request) {
  try {
    return NextResponse.json({ user: await requireUser() });
  } catch (e) {
    return apiError(e);
  }
}
