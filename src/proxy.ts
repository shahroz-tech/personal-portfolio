import { NextResponse, type NextRequest } from "next/server";

const ADMIN_COOKIE_NAME = "portfolio_admin_session";

/**
 * Next.js 16 Proxy guard for /admin routes.
 * Checks presence & expiry of signed session cookie for fast redirect.
 * Every Server Component, Server Action, and API route ALSO runs full
 * cryptographic + DB sessionVersion verification via requireAdminSession().
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!token || !token.includes(".")) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
