"use client";

import { Megaphone, Wallet, Settings } from "lucide-react";
import {
  DashboardLayout,
  type NavItem,
} from "@/components/layout/dashboard-layout";
import { useProtectedRoute } from "@/hooks/use-protected-route";

const navItems: NavItem[] = [
  { href: "/owner", label: "Campaigns", icon: Megaphone, exact: true },
  { href: "/owner/budget", label: "Budget", icon: Wallet },
  { href: "/owner/settings", label: "Settings", icon: Settings },
];

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ready } = useProtectedRoute("campaign_owner");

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
      homeHref="/owner"
      headerLeft={
        <span className="text-sm font-mono font-medium uppercase tracking-wider text-text-muted">
          Campaign Owner
        </span>
      }
      headerContent={
        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-text-secondary sm:block">
            Brand Admin
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-status-purple/10 text-sm font-semibold text-status-purple border border-status-purple/20 transition-all hover:bg-status-purple/20">
            B
          </div>
        </div>
      }
    >
      {children}
    </DashboardLayout>
  );
}
