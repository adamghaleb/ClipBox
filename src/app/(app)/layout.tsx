"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { CommandPalette } from "@/components/ui/command-palette";
import { NotificationCenter } from "@/components/ui/notification-center";
import { useAppStore } from "@/lib/store";
import {
  LayoutDashboard,
  Megaphone,
  FileVideo,
  Wallet,
  User,
  HelpCircle,
  Search,
  Menu,
  X,
  ChevronLeft,
  Command,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/submit/overview", label: "My Submissions", icon: FileVideo },
  { href: "/payouts", label: "Payouts", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/support", label: "Support", icon: HelpCircle },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const addRecentPage = useAppStore((s) => s.addRecentPage);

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

  // Full-screen routes that skip sidebar + top bar
  const isFullScreen = pathname.startsWith("/onboarding");

  if (isFullScreen) {
    return <div className="min-h-screen bg-bg-base">{children}</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Command Palette (rendered globally) */}
      <CommandPalette />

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
          collapsed ? "w-[72px]" : "w-64",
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
          <Link href="/dashboard" className="flex items-center gap-2.5">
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
              <span className="text-lg font-bold text-text-primary">
                ClipBox
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="hidden rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary lg:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      collapsed && "justify-center px-0",
                      isActive
                        ? "bg-brand/10 text-brand"
                        : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 shrink-0",
                        isActive ? "text-brand" : "text-text-muted",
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
              className="flex w-full items-center justify-center rounded-xl p-2.5 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary"
            >
              <ChevronLeft className="h-4 w-4 rotate-180" />
            </button>
          </div>
        )}

        {/* Mobile close */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute right-3 top-4 rounded-lg p-1.5 text-text-muted hover:bg-bg-elevated lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center gap-4 border-b border-border bg-bg-surface/80 px-4 backdrop-blur-xl lg:px-6">
          {/* Mobile menu button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Search bar — triggers command palette */}
          <div className="flex flex-1 items-center">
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
          </div>

          {/* Right section: notifications + avatar */}
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
