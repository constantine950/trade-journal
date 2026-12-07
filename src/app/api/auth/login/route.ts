import { NextResponse } from "next/server";
import { z } from "zod";
import { startSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { dummyHash, verifyPassword } from "@/lib/password";
import { clearFails, isBlocked, recordFail } from "@/lib/rateLimit";
import { HttpError, apiError } from "@/lib/utils";

const body = z.object({
  email: z.string().trim().toLowerCase().max(254),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  try {
    const { email, password } = body.parse(await req.json());

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
    const key = `${ip}|${email}`;
    if (await isBlocked(key)) {
      throw new HttpError(
        429,
        "Too many attempts. Try again in a few minutes.",
      );
    }

    const { rows } = await pool.query(
      "SELECT id, email, name, password_hash FROM users WHERE lower(email) = $1",
      [email],
    );
    const row = rows[0];
    const ok = await verifyPassword(
      password,
      row?.password_hash ?? (await dummyHash()),
    );

    if (!row || !ok) {
      await recordFail(key);
      throw new HttpError(401, "Wrong email or password");
    }

    await clearFails(key);
    await startSession(row.id);
    return NextResponse.json({
      user: { id: row.id, email: row.email, name: row.name },
    });
  } catch (e) {
    return apiError(e);
  }
}
