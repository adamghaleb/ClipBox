"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  LayoutDashboard,
  Megaphone,
  FileVideo,
  Wallet,
  User,
  HelpCircle,
  BarChart3,
} from "lucide-react";
import {
  DashboardLayout,
  type NavItem,
  type NavSection,
} from "@/components/layout/dashboard-layout";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { NotificationBell } from "@/components/layout/notification-bell";

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/submissions", label: "My Submissions", icon: FileVideo },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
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
  const [search, setSearch] = useState("");
  const { ready } = useProtectedRoute();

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
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && search.trim()) {
                router.push(
                  `/campaigns?q=${encodeURIComponent(search.trim())}`,
                );
              }
            }}
            placeholder="Search campaigns, creators..."
            className="h-9 w-full rounded-xl border border-border bg-bg-elevated pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-all focus:border-brand focus:ring-1 focus:ring-brand/20"
          />
        </div>
      }
      headerContent={
        <div className="flex items-center gap-3">
          <NotificationBell />
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand border border-brand/20 transition-all hover:bg-brand/20">
            A
          </div>
        </div>
      }
    >
      {children}
    </DashboardLayout>
  );
}
