import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

/**
 * Optimistic route protection: redirects anonymous visitors away from
 * private areas based on cookie presence. Real authorization happens in
 * the pages, server actions and services (see lib/auth/session.ts).
 */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/account",
  "/studio",
  "/admin",
  "/learn",
  "/checkout",
  "/become-a-creator",
];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !request.cookies.get(SESSION_COOKIE)?.value) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/account/:path*",
    "/studio/:path*",
    "/admin/:path*",
    "/learn/:path*",
    "/checkout/:path*",
    "/become-a-creator/:path*",
  ],
};
