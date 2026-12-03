import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

// A quick check, not the real security. If there's no session cookie at all, send
// the visitor to the login page and bring them back afterwards. The API checks the
// session properly on every request.
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/trades/:path*", "/analytics/:path*", "/settings/:path*"],
};
