import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import {
  apiLimiter,
  authLimiter,
  submissionLimiter,
  withdrawalLimiter,
} from "@/lib/rate-limit";

// Routes that never require auth
const PUBLIC_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/for-brands",
  "/discord",
  "/faq",
  "/blog",
  "/terms",
  "/privacy",
  "/ftc",
  "/contact",
  "/api/",
  "/auth/",
];

const PUBLIC_EXACT = ["/"];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_EXACT.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

// ── Rate limit helpers ────────────────────────────────────────────

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // x-forwarded-for can contain a comma-separated list; the first is the client.
    return forwarded.split(",")[0].trim();
  }
  return "unknown";
}

function rateLimitedResponse(resetAt: number): NextResponse {
  const retryAfterSec = Math.ceil((resetAt - Date.now()) / 1000);
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(retryAfterSec, 1)),
      },
    },
  );
}

/**
 * Pick the strictest applicable rate limiter for the route and check it.
 * Returns a 429 NextResponse if the client is over the limit, or null if ok.
 */
function applyRateLimit(pathname: string, ip: string): NextResponse | null {
  // Auth endpoints -- strictest limit (5 req/min)
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/auth/")
  ) {
    const result = authLimiter.check(`auth:${ip}`);
    if (result.limited) return rateLimitedResponse(result.resetAt);
    return null;
  }

  // Withdrawal requests
  if (pathname.startsWith("/api/withdrawals")) {
    const result = withdrawalLimiter.check(`withdrawal:${ip}`);
    if (result.limited) return rateLimitedResponse(result.resetAt);
    return null;
  }

  // Submission endpoints
  if (pathname.startsWith("/api/submissions")) {
    const result = submissionLimiter.check(`submission:${ip}`);
    if (result.limited) return rateLimitedResponse(result.resetAt);
    return null;
  }

  // General API routes
  if (pathname.startsWith("/api/")) {
    const result = apiLimiter.check(`api:${ip}`);
    if (result.limited) return rateLimitedResponse(result.resetAt);
    return null;
  }

  return null;
}

// ── Main middleware ───────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static assets / Next internals -- skip entirely (no rate limit, no auth)
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // ── Rate limiting (runs before auth to protect against brute-force) ──
  const ip = getClientIp(request);
  const rateLimitResponse = applyRateLimit(pathname, ip);
  if (rateLimitResponse) return rateLimitResponse;

  // Let public routes through
  if (isPublicRoute(pathname)) {
    const { supabaseResponse } = await updateSession(request);
    return supabaseResponse;
  }

  const { user, supabaseResponse } = await updateSession(request);

  // No session -> redirect to login
  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based access via app_metadata (not user-controllable)
  const role = user.app_metadata?.role ?? "creator";

  if (pathname.startsWith("/admin") && role !== "admin") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/owner") && role !== "campaign_owner") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
