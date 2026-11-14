"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { TextInput } from "@/components/auth/text-input";
import { PasswordInput } from "@/components/auth/password-input";
import { safeRedirect } from "@/lib/utils/url";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  async function handleGuestSignIn() {
    setError("");
    setGuestLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInAnonymously();

    if (authError) {
      setError(authError.message);
      setGuestLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-border bg-bg-card p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-text-primary">Welcome back</h1>
          <p className="mt-1.5 text-sm text-text-muted">
            Sign in to your ClipBox account
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-status-red/20 bg-status-red-bg px-4 py-3 text-sm text-status-red">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <PasswordInput
            id="password"
            label="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            labelExtra={
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-brand hover:text-brand-light transition-colors"
              >
                Forgot password?
              </Link>
            }
          />

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Signing in..." : "Log In"}
          </Button>
        </form>

        <OAuthButtons redirectTo={redirectTo} dividerPosition="before" />
      </div>

      <p className="mt-6 text-center text-sm text-text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-brand hover:text-brand-light transition-colors"
        >
          Sign Up
        </Link>
      </p>

      <button
        type="button"
        onClick={handleGuestSignIn}
        disabled={guestLoading || loading}
        className="mt-3 w-full rounded-lg border border-border px-4 py-2.5 text-sm text-text-muted transition-colors hover:bg-bg-card hover:text-text-primary disabled:opacity-50"
      >
        {guestLoading ? "Signing in..." : "Continue as Guest"}
      </button>
    </div>
  );
}
