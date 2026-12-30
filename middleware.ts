import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase();
  const { pathname } = request.nextUrl;

  // Support dedicated admin subdomain: admin.chickbazaar.com -> /admin/*
  const isAdminSubdomain =
    host.startsWith("admin.chickbazaar.com") || host.startsWith("admin.localhost");

  if (isAdminSubdomain) {
    // Allow API, static assets, and already-prefixed /admin paths through
    if (
      pathname.startsWith("/api") ||
      pathname.startsWith("/_next") ||
      pathname.startsWith("/admin") ||
      pathname.includes(".")
    ) {
      return NextResponse.next();
    }

    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
