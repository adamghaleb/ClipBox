"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ClipBoxLogo } from "@/components/ui/clipbox-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Menu, X, ChevronLeft } from "lucide-react";
import { PageTransition } from "@/components/layout/page-transition";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
};

export type NavSection = {
  label: string;
  items: NavItem[];
};

type DashboardLayoutProps = {
  children: React.ReactNode;
  navItems: NavItem[];
  /** Grouped nav sections with labels. Takes precedence over navItems when provided. */
  navSections?: NavSection[];
  homeHref: string;
  /** What to render in the header (right side of search area). Defaults to nothing. */
  headerContent?: React.ReactNode;
  /** Sidebar width when expanded. Default "w-64". */
  sidebarWidth?: string;
  /** Optional subtitle under the logo. */
  logoSubtitle?: { text: string; className?: string };
  /** Optional header left content (search bar, label, etc). */
  headerLeft?: React.ReactNode;
  /** Full-screen bypass paths (e.g. /onboarding). Children render without layout. */
  fullScreenPaths?: string[];
};

export function DashboardLayout({
  children,
  navItems,
  navSections,
  homeHref,
  headerContent,
  sidebarWidth = "w-64",
  logoSubtitle,
  headerLeft,
  fullScreenPaths = [],
}: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Full-screen bypass
  if (fullScreenPaths.some((p) => pathname.startsWith(p))) {
    return <div className="min-h-screen bg-bg-base">{children}</div>;
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-bg-surface transition-all duration-300 lg:static",
          collapsed ? "w-[72px]" : sidebarWidth,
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
          <Link href={homeHref} className="flex items-center gap-2.5">
            <ClipBoxLogo size={28} className="shrink-0" />
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight text-brand">
                  ClipBox
                </span>
                {logoSubtitle && (
                  <span
                    className={cn(
                      "text-[10px] font-mono font-medium uppercase tracking-wider",
                      logoSubtitle.className || "text-text-muted",
                    )}
                  >
                    {logoSubtitle.text}
                  </span>
                )}
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="hidden rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary lg:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navSections ? (
            <div className="flex flex-col gap-4">
              {navSections.map((section) => (
                <div key={section.label}>
                  {!collapsed && (
                    <p className="mb-1.5 px-3 text-[10px] font-mono font-semibold uppercase tracking-widest text-text-muted">
                      {section.label}
                    </p>
                  )}
                  <ul className="flex flex-col gap-1">
                    {section.items.map((item) => {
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
                                "h-5 w-5 shrink-0 transition-colors",
                                active ? "text-brand" : "text-text-muted",
                              )}
                            />
                            {!collapsed && item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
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
                          "h-5 w-5 shrink-0 transition-colors",
                          active ? "text-brand" : "text-text-muted",
                        )}
                      />
                      {!collapsed && item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Sidebar footer */}
        <div className="flex items-center gap-2 border-t border-border p-3">
          <ThemeToggle />
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center rounded-xl p-2.5 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            >
              <ChevronLeft className="h-4 w-4 rotate-180" />
            </button>
          )}
        </div>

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
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center">{headerLeft}</div>

          {headerContent}
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
