"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { safeRedirect } from "@/lib/utils/url";
import { GoogleIcon } from "@/components/icons/google-icon";
import { DiscordIcon } from "@/components/icons/discord-icon";

interface OAuthButtonsProps {
  /** The URL to redirect to after successful OAuth sign-in */
  redirectTo: string;
  /** Text shown in the divider (e.g. "or" or "or sign up with email") */
  dividerText?: string;
  /** Where to render the divider relative to the buttons. Default: "after" */
  dividerPosition?: "before" | "after";
}

export function OAuthButtons({
  redirectTo,
  dividerText = "or",
  dividerPosition = "after",
}: OAuthButtonsProps) {
  const [loadingProvider, setLoadingProvider] = useState<
    "google" | "discord" | null
  >(null);

  async function handleOAuth(provider: "google" | "discord") {
    setLoadingProvider(provider);
    const validatedRedirect = safeRedirect(redirectTo);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(validatedRedirect)}`,
      },
    });
  }

  const divider = (
    <div className="my-6 flex items-center gap-3">
      <div className="h-px flex-1 bg-border" />
      <span className="text-xs text-text-muted">{dividerText}</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );

  const buttons = (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => handleOAuth("google")}
        disabled={loadingProvider !== null}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-bg-card-hover disabled:opacity-50"
      >
        <GoogleIcon />
        {loadingProvider === "google" ? "Redirecting..." : "Google"}
      </button>
      <button
        type="button"
        onClick={() => handleOAuth("discord")}
        disabled={loadingProvider !== null}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-bg-card-hover disabled:opacity-50"
      >
        <DiscordIcon />
        {loadingProvider === "discord" ? "Redirecting..." : "Discord"}
      </button>
    </div>
  );

  return (
    <>
      {dividerPosition === "before" && divider}
      {buttons}
      {dividerPosition === "after" && divider}
    </>
  );
}
