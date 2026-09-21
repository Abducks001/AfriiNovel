import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (!pathname.startsWith("/api/")) {
    const isPublicPage = pathname === "/" || pathname.startsWith("/auth") || pathname.startsWith("/_next") || pathname.includes(".");
    if (isPublicPage || request.cookies.has("afriinovel_session")) return NextResponse.next();
    return NextResponse.redirect(new URL(`/auth/sign-in?next=${encodeURIComponent(pathname)}`, request.url));
  }
  if (!MUTATING_METHODS.has(request.method)) return NextResponse.next();
  const expectedOrigin = request.nextUrl.origin;
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const validOrigin = origin === expectedOrigin || (!origin && typeof referer === "string" && referer.startsWith(`${expectedOrigin}/`));
  if (!validOrigin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  return NextResponse.next();
}

export const config = { matcher: ["/api/:path*"] };