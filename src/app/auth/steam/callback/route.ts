import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  validateSteamCallback,
  fetchSteamProfile,
} from "@/lib/integrations/steam";
import { logError } from "@/lib/logger";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  try {
    // Validate the Steam OpenID callback
    const steamId = await validateSteamCallback(searchParams);

    if (!steamId) {
      return NextResponse.redirect(
        `${origin}/profile?error=steam_validation_failed`,
      );
    }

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

    // Fetch Steam profile data
    const steamProfile = await fetchSteamProfile(steamId);

    // Determine verified gamer status (50+ hours)
    const VERIFIED_GAMER_HOURS = 50;
    const verifiedGamer = steamProfile.hoursPlayed >= VERIFIED_GAMER_HOURS;

    // Update profile in database
    const { error } = await supabase
      .from("profiles")
      .update({
        steam_id: steamId,
        steam_profile: steamProfile,
        verified_gamer: verifiedGamer,
      })
      .eq("id", user.id);

    if (error) {
      logError("steamCallback", error);
      return NextResponse.redirect(`${origin}/profile?error=steam_link_failed`);
    }

    return NextResponse.redirect(`${origin}/profile?steam=linked`);
  } catch (error) {
    logError("steamCallback", error);
    return NextResponse.redirect(`${origin}/profile?error=steam_error`);
  }
}
