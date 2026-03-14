"use client";

import {
  LayoutDashboard,
  Megaphone,
  PlusCircle,
  Shield,
  Users,
  Contact,
  HelpCircle,
  Building2,
  ScrollText,
  Trophy,
} from "lucide-react";
import {
  DashboardLayout,
  type NavItem,
} from "@/components/layout/dashboard-layout";
import { useProtectedRoute } from "@/hooks/use-protected-route";

const navItems: NavItem[] = [
  { href: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
  {
    href: "/admin/campaigns/create",
    label: "Create Campaign",
    icon: PlusCircle,
  },
  { href: "/admin/moderation", label: "Moderation", icon: Shield },
  { href: "/admin/users", label: "Users", icon: Users },
  {
    href: "/admin/brand-approvals",
    label: "Brand Approvals",
    icon: Building2,
  },
  { href: "/admin/crm", label: "CRM", icon: Contact },
  { href: "/admin/support", label: "Support", icon: HelpCircle },
  { href: "/admin/challenges", label: "Challenges", icon: Trophy },
  { href: "/admin/audit-log", label: "Audit Log", icon: ScrollText },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ready } = useProtectedRoute("admin");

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
      homeHref="/admin"
      sidebarWidth="w-72"
      logoSubtitle={{ text: "Admin", className: "text-status-red" }}
      headerLeft={
        <span className="text-sm font-mono font-medium uppercase tracking-wider text-status-red">
          Admin Panel
        </span>
      }
      headerContent={
        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-text-secondary sm:block">
            Super Admin
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-status-red/10 text-sm font-semibold text-status-red border border-status-red/20 transition-all hover:bg-status-red/20">
            S
          </div>
        </div>
      }
    >
      {children}
    </DashboardLayout>
  );
}
