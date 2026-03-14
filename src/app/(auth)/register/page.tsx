"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { TextInput } from "@/components/auth/text-input";
import { PasswordInput } from "@/components/auth/password-input";

type RegistrationRole = "creator" | "brand";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-border bg-bg-card p-8 shadow-sm animate-pulse h-96" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referralCode = searchParams.get("ref") ?? "";
  const [role, setRole] = useState<RegistrationRole>("creator");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError("");
    setLoading(true);

    const supabase = createClient();

    // Brands register as "creator" initially with a pending_brand flag.
    // An admin must approve them before they become a campaign_owner.
    const metadata: Record<string, unknown> = {
      username,
      role: "creator",
    };

    if (role === "brand") {
      metadata.pending_brand = true;
      metadata.company_name = companyName || username;
      if (website) metadata.website = website;
    }

    // Pass referral code through to the profile creation trigger
    if (referralCode) {
      metadata.referral_code_used = referralCode;
    }

    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/onboarding");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-border bg-bg-card p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-text-primary">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-text-muted">
            {role === "creator"
              ? "Start earning from your clips today"
              : "Launch campaigns and reach creators"}
          </p>
        </div>

        {/* Role Selection Tabs */}
        <div className="mb-6 flex rounded-xl border border-border bg-bg-elevated p-1">
          <button
            type="button"
            onClick={() => setRole("creator")}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
              role === "creator"
                ? "bg-brand text-white shadow-sm"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            Creator
          </button>
          <button
            type="button"
            onClick={() => setRole("brand")}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
              role === "brand"
                ? "bg-brand text-white shadow-sm"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            Brand
          </button>
        </div>

        {referralCode && (
          <div className="mb-4 rounded-xl border border-status-green/20 bg-status-green-bg px-4 py-3 text-sm text-status-green">
            Referral code applied! You will receive a $2 bonus after signing up.
          </div>
        )}

        {role === "brand" && (
          <div className="mb-4 rounded-xl border border-status-amber/20 bg-status-amber-bg px-4 py-3 text-sm text-status-amber">
            Brand accounts require admin approval before you can create
            campaigns.
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-status-red/20 bg-status-red-bg px-4 py-3 text-sm text-status-red">
            {error}
          </div>
        )}

        <OAuthButtons
          redirectTo="/onboarding"
          dividerText="or sign up with email"
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id="username"
            label="Username"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={role === "creator" ? "clipmaster_pro" : "your_brand"}
          />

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

          {/* Brand-specific fields */}
          {role === "brand" && (
            <>
              <TextInput
                id="companyName"
                label="Company Name"
                autoComplete="organization"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Games Inc."
              />
              <TextInput
                id="website"
                label="Website (optional)"
                type="url"
                autoComplete="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://your-brand.com"
              />
            </>
          )}

          <PasswordInput
            id="password"
            label="Password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
          />

          <TextInput
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            error={
              confirmPassword && password !== confirmPassword
                ? "Passwords do not match"
                : undefined
            }
          />

          {/* Terms Checkbox */}
          <label className="flex items-start gap-3 cursor-pointer">
            <div className="relative mt-0.5">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="peer sr-only"
                required
              />
              <div className="flex h-5 w-5 items-center justify-center rounded-md border border-border-strong bg-bg-elevated transition-all peer-checked:border-brand peer-checked:bg-brand">
                {agreedToTerms && (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    className="text-white"
                  >
                    <path
                      d="M2.5 6L5 8.5L9.5 3.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm text-text-muted">
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-brand hover:text-brand-light transition-colors"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-brand hover:text-brand-light transition-colors"
              >
                Privacy Policy
              </Link>
            </span>
          </label>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-brand hover:text-brand-light transition-colors"
        >
          Log In
        </Link>
      </p>
    </div>
  );
}
