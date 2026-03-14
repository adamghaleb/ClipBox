"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ClipBoxLogo } from "@/components/ui/clipbox-logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const role = user?.user_metadata?.role;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4">
      <nav
        className={cn(
          "nav-blur flex items-center gap-2 rounded-full border border-border bg-bg-surface/80 px-4 transition-all duration-300",
          scrolled ? "h-12 px-5" : "h-14 px-6",
        )}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mr-6">
          <ClipBoxLogo
            size={scrolled ? 20 : 24}
            className={cn(
              "transition-all duration-300",
              scrolled ? "w-5 h-5" : "w-6 h-6",
            )}
          />
          <span
            className={cn(
              "font-bold text-text-primary transition-all duration-300",
              scrolled ? "text-base" : "text-lg",
            )}
          >
            ClipBox
          </span>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/campaigns"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            Browse Campaigns
          </Link>
          <Link
            href="/for-brands"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            For Brands
          </Link>
          <Link
            href="/discord"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            Discord
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 ml-6">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href={
                  role === "admin"
                    ? "/admin"
                    : role === "campaign_owner"
                      ? "/owner"
                      : "/dashboard"
                }
                className="hidden sm:inline-flex text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Dashboard
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full border-border-strong"
                onClick={handleLogout}
              >
                Log Out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Log In
              </Link>
              <Link href="/register">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full border-border-strong"
                >
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
