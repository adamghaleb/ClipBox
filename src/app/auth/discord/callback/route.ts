import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { exchangeDiscordCode } from "@/lib/integrations/discord";
import { logError } from "@/lib/logger";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/profile?error=discord_no_code`);
  }

  try {
    // Get current authenticated user
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options),
              );
            } catch {
              // Ignore — cookie set from server component
            }
          },
        },
      },
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(`${origin}/login?error=not_authenticated`);
    }

    // Exchange the authorization code for Discord profile data
    const redirectUri = `${origin}/auth/discord/callback`;
    const discordProfile = await exchangeDiscordCode(code, redirectUri);

    // Update profile in database
    const { error } = await supabase
      .from("profiles")
      .update({
        discord_id: discordProfile.id,
        discord_username: discordProfile.username,
      })
      .eq("id", user.id);

    if (error) {
      logError("discordCallback", error);
      return NextResponse.redirect(
        `${origin}/profile?error=discord_link_failed`,
      );
    }

    return NextResponse.redirect(`${origin}/profile?discord=linked`);
  } catch (error) {
    logError("discordCallback", error);
    return NextResponse.redirect(`${origin}/profile?error=discord_error`);
  }
}
