import { NextResponse } from "next/server";
import { ZodError } from "zod";

// One place that turns any error into a sensible JSON response.
export function apiError(e: unknown) {
  if (e instanceof ZodError) {
    return NextResponse.json(
      { error: "Invalid request", issues: e.issues },
      { status: 400 },
    );
  }
  if (e instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Body must be valid JSON" },
      { status: 400 },
    );
  }
  console.error(e);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}
