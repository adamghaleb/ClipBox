"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Megaphone,
  PlusCircle,
  Shield,
  Users,
  Contact,
  HelpCircle,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/admin/create", label: "Create Campaign", icon: PlusCircle },
  { href: "/admin/moderation", label: "Moderation", icon: Shield },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/crm", label: "CRM", icon: Contact },
  { href: "/admin/support", label: "Support", icon: HelpCircle },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-bg-surface transition-all duration-300 lg:static",
          collapsed ? "w-[72px]" : "w-72",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Sidebar header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border px-4",
            collapsed ? "justify-center" : "justify-between",
          )}
        >
          <Link href="/admin" className="flex items-center gap-2.5">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              className="shrink-0 text-brand"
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
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight text-text-primary">
                  ClipBox
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-status-red">
                  Admin
                </span>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="hidden min-h-11 min-w-11 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary lg:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-brand/10 text-brand"
                        : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 shrink-0",
                        active ? "text-brand" : "text-text-muted",
                      )}
                    />
                    {!collapsed && item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar footer -- expand button when collapsed */}
        {collapsed && (
          <div className="border-t border-border p-3">
            <button
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="flex w-full min-h-11 items-center justify-center rounded-xl text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary"
            >
              <ChevronLeft className="h-4 w-4 rotate-180" />
            </button>
          </div>
        )}

        {/* Mobile close */}
        <button
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="absolute right-3 top-4 flex min-h-11 min-w-11 items-center justify-center rounded-lg text-text-muted hover:bg-bg-elevated lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center gap-4 border-b border-border bg-bg-surface/80 px-4 backdrop-blur-xl lg:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center">
            <span className="text-sm font-medium text-status-red">
              Admin Panel
            </span>
          </div>

          {/* Admin avatar */}
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-text-secondary sm:block">
              Super Admin
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-status-red/20 text-sm font-semibold text-status-red">
              S
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
