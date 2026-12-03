import { NextResponse } from "next/server";
import { endSession } from "@/lib/auth";
import { apiError } from "@/lib/utils";

export async function POST(_req: Request) {
  try {
    await endSession();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e);
  }
}
