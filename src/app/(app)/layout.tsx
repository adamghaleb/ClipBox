"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, Command } from "lucide-react";
import { CelebrationRenderer } from "@/components/celebrations";
import { useCelebrations } from "@/hooks/use-celebrations";
import {
  LayoutDashboard,
  Megaphone,
  FileVideo,
  Wallet,
  User,
  HelpCircle,
  BarChart3,
  Compass,
  Trophy,
  ShoppingBag,
} from "lucide-react";
import {
  DashboardLayout,
  type NavItem,
  type NavSection,
} from "@/components/layout/dashboard-layout";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { NotificationCenter } from "@/components/ui/notification-center";
import { CommandPalette } from "@/components/ui/command-palette";
import { usePersistedAppStore } from "@/lib/store";

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/submissions", label: "My Submissions", icon: FileVideo },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/challenges", label: "Challenges", icon: Trophy },
  { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { href: "/payouts", label: "Payouts", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/support", label: "Support", icon: HelpCircle },
];

const navSections: NavSection[] = [
  {
    label: "My Work",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/campaigns", label: "Campaigns", icon: Megaphone },
      { href: "/submissions", label: "My Submissions", icon: FileVideo },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Discover",
    items: [
      { href: "/explore", label: "Explore", icon: Compass },
      { href: "/challenges", label: "Challenges", icon: Trophy },
      { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
    ],
  },
  {
    label: "Money",
    items: [{ href: "/payouts", label: "Payouts", icon: Wallet }],
  },
  {
    label: "Account",
    items: [
      { href: "/profile", label: "Profile", icon: User },
      { href: "/support", label: "Support", icon: HelpCircle },
    ],
  },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready } = useProtectedRoute();
  const addRecentPage = usePersistedAppStore((s) => s.addRecentPage);
  const { activeCelebration, closeCelebration, prefersReducedMotion } =
    useCelebrations();

  // Track recent pages
  useEffect(() => {
    const navItem = navItems.find(
      (item) => pathname === item.href || pathname.startsWith(item.href + "/"),
    );
    if (navItem) {
      addRecentPage(navItem.href, navItem.label);
    }
  }, [pathname, addRecentPage]);

  // Trigger command palette by clicking the search bar
  function openCommandPalette() {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        bubbles: true,
      }),
    );
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          <span className="text-sm text-text-muted">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      navItems={navItems}
      navSections={navSections}
      homeHref="/dashboard"
      fullScreenPaths={["/onboarding"]}
      headerLeft={
        <button
          onClick={openCommandPalette}
          className="relative flex w-full max-w-md items-center gap-2 rounded-xl border border-border bg-bg-elevated px-3 py-2 text-left transition-colors hover:border-border-strong"
        >
          <Search className="h-4 w-4 shrink-0 text-text-muted" />
          <span className="flex-1 text-sm text-text-muted">
            Search campaigns, creators...
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border bg-bg-surface px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>
      }
      headerContent={
        <div className="flex items-center gap-3">
          <NotificationCenter />
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand border border-brand/20 transition-all hover:bg-brand/20">
            A
          </div>
        </div>
      }
    >
      {/* Celebration overlay (renders above everything) */}
      <CelebrationRenderer
        celebration={activeCelebration}
        onClose={closeCelebration}
        prefersReducedMotion={prefersReducedMotion}
      />
      <CommandPalette />
      {children}
    </DashboardLayout>
  );
}
