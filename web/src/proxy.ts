import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic gate only: bounce visitors with no session cookie away from private areas.
 * Real authorization happens on the server in every page and action (requireUser / role checks).
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("aud_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
