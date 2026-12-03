import { NextResponse } from "next/server";
import { z } from "zod";
import { createUser, startSession } from "@/lib/auth";
import { HttpError, apiError } from "@/lib/utils";

const body = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(200, "Password is too long"),
});

export async function POST(req: Request) {
  try {
    if (process.env.REGISTRATION === "closed") {
      throw new HttpError(403, "Registration is closed");
    }
    const input = body.parse(await req.json());
    const user = await createUser(input);
    await startSession(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    // The unique index on lower(email) rejected a duplicate.
    if ((e as { code?: string }).code === "23505") {
      return NextResponse.json(
        { error: "That email is already registered" },
        { status: 409 },
      );
    }
    return apiError(e);
  }
}
