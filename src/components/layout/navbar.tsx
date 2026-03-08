"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className={cn(
              "text-brand transition-all duration-300",
              scrolled ? "w-5 h-5" : "w-6 h-6",
            )}
          >
            <path
              d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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
            href="#"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            Browse Campaigns
          </Link>
          <Link
            href="#"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            For Brands
          </Link>
          <Link
            href="#"
            className={cn(
              "rounded-full px-4 font-medium text-text-secondary transition-colors hover:text-text-primary hover:bg-white/5",
              scrolled ? "py-1.5 text-sm" : "py-2 text-sm",
            )}
          >
            Discord
          </Link>
        </div>

        {/* Right Auth Section */}
        <div className="flex items-center gap-3 ml-6">
          <Link
            href="#"
            className="hidden sm:inline-flex text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            Log In
          </Link>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full border-border-strong"
          >
            Sign Up
          </Button>
        </div>
      </nav>
    </header>
  );
}
