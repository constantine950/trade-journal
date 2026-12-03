import { NextResponse } from "next/server";
import { ZodError } from "zod";

// Throw this anywhere in an API route to send back a specific status.
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// One place that turns any error into a sensible JSON response.
export function apiError(e: unknown) {
  if (e instanceof HttpError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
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
