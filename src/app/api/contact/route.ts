import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations/contact";
import { createRateLimiter } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { logError } from "@/lib/logger";

// Rate limiter: 3 contact submissions per IP per hour
const contactLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 3,
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "unknown";
}

export async function POST(request: Request) {
  // Rate limiting
  const ip = getClientIp(request);
  const rateLimitResult = contactLimiter.check(`contact:${ip}`);
  if (rateLimitResult.limited) {
    const retryAfterSec = Math.ceil(
      (rateLimitResult.resetAt - Date.now()) / 1000,
    );
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(retryAfterSec, 1)) },
      },
    );
  }

  // Parse body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  // Validate
  const result = contactSchema.safeParse(body);
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? "Invalid input";
    return NextResponse.json({ error: firstError }, { status: 400 });
  }

  const { name, email, subject, message, honeypot } = result.data;

  // Honeypot check — if filled, silently accept but don't store
  if (honeypot && honeypot.length > 0) {
    // Respond as if successful to not tip off bot
    return NextResponse.json({ success: true });
  }

  // Store in Supabase
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
      ip_address: ip,
    });

    if (error) {
      logError("contact.insert", error);
      return NextResponse.json(
        { error: "Failed to submit message. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    logError("contact.handler", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
