"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { TextInput } from "@/components/auth/text-input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo:
          window.location.origin + "/auth/callback?next=/reset-password",
      },
    );

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-border bg-bg-card p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-text-primary">
            Reset your password
          </h1>
          <p className="mt-1.5 text-sm text-text-muted">
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-status-red/20 bg-status-red-bg px-4 py-3 text-sm text-status-red">
            {error}
          </div>
        )}

        {success ? (
          <div className="mb-4 rounded-xl border border-status-green/20 bg-status-green-bg px-4 py-3 text-sm text-status-green">
            Check your email for a reset link
          </div>
        ) : (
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

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-text-muted">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-medium text-brand hover:text-brand-light transition-colors"
        >
          Back to Login
        </Link>
      </p>
    </div>
  );
}
