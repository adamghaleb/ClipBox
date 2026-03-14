"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ClipBoxLogo } from "@/components/ui/clipbox-logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="text-text-primary"
    >
      <line
        x1="3"
        y1="5"
        x2="17"
        y2="5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={cn(
          "origin-center transition-transform duration-300",
          open && "translate-y-[5px] rotate-45",
        )}
      />
      <line
        x1="3"
        y1="10"
        x2="17"
        y2="10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={cn("transition-opacity duration-200", open && "opacity-0")}
      />
      <line
        x1="3"
        y1="15"
        x2="17"
        y2="15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={cn(
          "origin-center transition-transform duration-300",
          open && "-translate-y-[5px] -rotate-45",
        )}
      />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "/campaigns", label: "Browse Campaigns" },
  { href: "/for-brands", label: "For Brands" },
  { href: "/discord", label: "Discord" },
] as const;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Scroll listener
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auth listener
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

  // Close menu on route change
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // Body scroll lock when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    closeMenu();
    router.push("/");
    router.refresh();
  }

  const role = user?.user_metadata?.role;
  const dashboardHref =
    role === "admin"
      ? "/admin"
      : role === "campaign_owner"
        ? "/owner"
        : "/dashboard";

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

        {/* Center Nav Links — hidden on mobile */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5",
                scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 ml-6">
          <ThemeToggle />

          {/* Hamburger — mobile only */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center w-9 h-9 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <HamburgerIcon open={menuOpen} />
          </button>

          {/* Desktop auth links */}
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="hidden md:inline-flex text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Dashboard
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="hidden md:inline-flex rounded-full border-border-strong"
                onClick={handleLogout}
              >
                Log Out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden md:inline-flex text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Log In
              </Link>
              <Link href="/register" className="hidden md:inline-flex">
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

      {/* Mobile Menu Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Mobile Menu Panel */}
      <div
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Mobile navigation"
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-[280px] max-w-[85vw] bg-bg-surface/95 backdrop-blur-xl border-l border-border shadow-2xl transition-transform duration-300 ease-out md:hidden",
          menuOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        {/* Close button */}
        <div className="flex items-center justify-end p-4">
          <button
            type="button"
            onClick={closeMenu}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Close menu"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="text-text-primary"
            >
              <line
                x1="4"
                y1="4"
                x2="16"
                y2="16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="16"
                y1="4"
                x2="4"
                y2="16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col px-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className="py-3 text-base font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              {link.label}
            </Link>
          ))}

          {/* Divider */}
          <div className="my-3 h-px bg-border" />

          {/* Auth Links */}
          {user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={closeMenu}
                className="py-3 text-base font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="py-3 text-left text-base font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={closeMenu}
                className="py-3 text-base font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                Log In
              </Link>
              <Link href="/register" onClick={closeMenu} className="mt-2">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full rounded-full border-border-strong"
                >
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
