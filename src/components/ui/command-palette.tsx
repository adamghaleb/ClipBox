"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  Megaphone,
  FileVideo,
  Wallet,
  User,
  HelpCircle,
  ArrowRight,
  Clock,
  Zap,
  Moon,
  Sun,
  Command,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { mockCampaigns } from "@/lib/mock-data";
import {
  usePersistedAppStore,
  useRecentlyViewedStore,
  type UserRole,
} from "@/lib/store";

// ─── Types ───────────────────────────────────────────────────────────────────

type CommandCategory = "pages" | "campaigns" | "actions" | "recent";

type CommandItem = {
  id: string;
  label: string;
  description?: string;
  category: CommandCategory;
  icon: React.ReactNode;
  action: () => void;
  keywords?: string[];
  roles?: UserRole[];
};

// ─── Fuzzy match ─────────────────────────────────────────────────────────────

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;

  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (t.includes(q)) return 80;

  let qi = 0;
  let consecutive = 0;
  let maxConsecutive = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      maxConsecutive = Math.max(maxConsecutive, consecutive);
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? 50 + maxConsecutive * 10 : 0;
}

// ─── Category labels ─────────────────────────────────────────────────────────

const categoryLabels: Record<CommandCategory, string> = {
  pages: "Pages",
  campaigns: "Campaigns",
  actions: "Actions",
  recent: "Recent",
};

const categoryOrder: CommandCategory[] = [
  "recent",
  "pages",
  "campaigns",
  "actions",
];

// ─── Component ───────────────────────────────────────────────────────────────

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const userRole = usePersistedAppStore((s) => s.userRole);
  const recentPages = usePersistedAppStore((s) => s.recentPages);
  const recentCampaigns = useRecentlyViewedStore((s) => s.recentCampaigns);

  // ─── Build command items ─────────────────────────────────────────────────

  const allItems = useMemo((): CommandItem[] => {
    const items: CommandItem[] = [];

    // Recent pages
    recentPages
      .slice(0, 5)
      .forEach((page: { href: string; label: string; visitedAt: string }) => {
        items.push({
          id: `recent-${page.href}`,
          label: page.label,
          description: page.href,
          category: "recent",
          icon: <Clock className="h-4 w-4" />,
          action: () => router.push(page.href),
          keywords: [page.label, page.href],
        });
      });

    // Recent campaigns as recent items
    recentCampaigns.slice(0, 3).forEach((campaign) => {
      items.push({
        id: `recent-campaign-${campaign.id}`,
        label: campaign.name,
        description: `${campaign.ownerName} -- recently viewed`,
        category: "recent",
        icon: <Clock className="h-4 w-4" />,
        action: () => router.push(`/campaigns/${campaign.id}`),
        keywords: [campaign.name, campaign.ownerName],
      });
    });

    // Navigation pages
    const pages = [
      {
        href: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard className="h-4 w-4" />,
        roles: ["CREATOR", "OWNER", "ADMIN"] as UserRole[],
      },
      {
        href: "/campaigns",
        label: "Browse Campaigns",
        icon: <Megaphone className="h-4 w-4" />,
        roles: ["CREATOR", "OWNER", "ADMIN"] as UserRole[],
      },
      {
        href: "/submit/overview",
        label: "My Submissions",
        icon: <FileVideo className="h-4 w-4" />,
        roles: ["CREATOR"] as UserRole[],
      },
      {
        href: "/payouts",
        label: "Payouts",
        icon: <Wallet className="h-4 w-4" />,
        roles: ["CREATOR"] as UserRole[],
      },
      {
        href: "/profile",
        label: "Profile",
        icon: <User className="h-4 w-4" />,
        roles: ["CREATOR", "OWNER", "ADMIN"] as UserRole[],
      },
      {
        href: "/support",
        label: "Support",
        icon: <HelpCircle className="h-4 w-4" />,
        roles: ["CREATOR", "OWNER", "ADMIN"] as UserRole[],
      },
      {
        href: "/owner",
        label: "Campaign Owner Dashboard",
        icon: <Megaphone className="h-4 w-4" />,
        roles: ["OWNER", "ADMIN"] as UserRole[],
      },
      {
        href: "/admin",
        label: "Admin Dashboard",
        icon: <Zap className="h-4 w-4" />,
        roles: ["ADMIN"] as UserRole[],
      },
    ];

    pages.forEach((page) => {
      if (page.roles.includes(userRole)) {
        items.push({
          id: `page-${page.href}`,
          label: page.label,
          description: page.href,
          category: "pages",
          icon: page.icon,
          action: () => router.push(page.href),
          keywords: [page.label],
          roles: page.roles,
        });
      }
    });

    // Campaigns from mock data
    mockCampaigns.forEach((campaign) => {
      items.push({
        id: `campaign-${campaign.id}`,
        label: campaign.name,
        description: `${campaign.ownerName} -- $${campaign.cpmRate.toFixed(2)} CPM`,
        category: "campaigns",
        icon: <Megaphone className="h-4 w-4" />,
        action: () => router.push(`/campaigns/${campaign.slug}`),
        keywords: [
          campaign.name,
          campaign.ownerName,
          ...campaign.gameCategories,
        ],
      });
    });

    // Actions
    const actions: {
      id: string;
      label: string;
      description: string;
      icon: React.ReactNode;
      action: () => void;
      keywords: string[];
      roles?: UserRole[];
    }[] = [
      {
        id: "action-submit-clip",
        label: "Submit a Clip",
        description: "Choose a campaign and submit your video",
        icon: <FileVideo className="h-4 w-4" />,
        action: () => router.push("/campaigns"),
        keywords: ["submit", "clip", "video", "upload"],
        roles: ["CREATOR"],
      },
      {
        id: "action-withdraw",
        label: "Withdraw Earnings",
        description: "Go to payouts to withdraw your balance",
        icon: <Wallet className="h-4 w-4" />,
        action: () => router.push("/payouts"),
        keywords: ["withdraw", "payout", "money", "earnings", "cash"],
        roles: ["CREATOR"],
      },
    ];

    actions.forEach((action) => {
      if (!action.roles || action.roles.includes(userRole)) {
        items.push({
          ...action,
          category: "actions",
        });
      }
    });

    return items;
  }, [router, userRole, recentPages, recentCampaigns]);

  // ─── Filter items ────────────────────────────────────────────────────────

  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      // Show recent first, then pages, limit campaigns
      return allItems.filter(
        (item) => item.category !== "campaigns" || allItems.indexOf(item) < 30,
      );
    }

    return allItems
      .filter((item) => {
        const searchText = [
          item.label,
          item.description ?? "",
          ...(item.keywords ?? []),
        ].join(" ");
        return fuzzyMatch(query, searchText);
      })
      .sort((a, b) => {
        const scoreA = Math.max(
          fuzzyScore(query, a.label),
          fuzzyScore(query, a.description ?? ""),
          ...(a.keywords?.map((k) => fuzzyScore(query, k)) ?? [0]),
        );
        const scoreB = Math.max(
          fuzzyScore(query, b.label),
          fuzzyScore(query, b.description ?? ""),
          ...(b.keywords?.map((k) => fuzzyScore(query, k)) ?? [0]),
        );
        return scoreB - scoreA;
      });
  }, [query, allItems]);

  // Group by category
  const grouped = useMemo(() => {
    const groups: Record<CommandCategory, CommandItem[]> = {
      recent: [],
      pages: [],
      campaigns: [],
      actions: [],
    };
    filteredItems.forEach((item) => {
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredItems]);

  // Flat list for keyboard nav
  const flatItems = useMemo(() => {
    const items: CommandItem[] = [];
    categoryOrder.forEach((cat) => {
      items.push(...grouped[cat]);
    });
    return items;
  }, [grouped]);

  // ─── Keyboard shortcut to open ───────────────────────────────────────────

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // ─── Keyboard navigation ─────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, flatItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flatItems[selectedIndex];
        if (item) {
          item.action();
          setOpen(false);
        }
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    },
    [flatItems, selectedIndex],
  );

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(
      `[data-index="${selectedIndex}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // Reset selected index on query change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // ─── Render ──────────────────────────────────────────────────────────────

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-4 top-[12vh] z-[101] mx-auto max-w-xl"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-bg-surface shadow-2xl shadow-black/40">
              {/* Search input */}
              <div className="flex items-center gap-3 border-b border-border px-4">
                <Search className="h-4 w-4 shrink-0 text-text-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search pages, campaigns, actions..."
                  className="h-12 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
                />
                <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2">
                {flatItems.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-sm text-text-muted">
                      No results for &quot;{query}&quot;
                    </p>
                  </div>
                ) : (
                  categoryOrder.map((category) => {
                    const items = grouped[category];
                    if (items.length === 0) return null;

                    return (
                      <div key={category} className="mb-2 last:mb-0">
                        <p className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-text-muted">
                          {categoryLabels[category]}
                        </p>
                        {items.map((item) => {
                          flatIndex++;
                          const idx = flatIndex;
                          const isSelected = idx === selectedIndex;

                          return (
                            <button
                              key={item.id}
                              data-index={idx}
                              onClick={() => {
                                item.action();
                                setOpen(false);
                              }}
                              onMouseEnter={() => setSelectedIndex(idx)}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                                isSelected
                                  ? "bg-brand/10 text-brand"
                                  : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
                              )}
                            >
                              <div
                                className={cn(
                                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                                  isSelected
                                    ? "bg-brand/20 text-brand"
                                    : "bg-bg-elevated text-text-muted",
                                )}
                              >
                                {item.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  className={cn(
                                    "text-sm font-medium truncate",
                                    isSelected
                                      ? "text-text-primary"
                                      : "text-text-primary",
                                  )}
                                >
                                  {item.label}
                                </p>
                                {item.description && (
                                  <p className="text-xs text-text-muted truncate">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              {isSelected && (
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer hints */}
              <div className="flex items-center gap-4 border-t border-border px-4 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <kbd className="rounded border border-border bg-bg-elevated px-1 py-0.5 text-[10px]">
                    ↑↓
                  </kbd>
                  Navigate
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <kbd className="rounded border border-border bg-bg-elevated px-1 py-0.5 text-[10px]">
                    ↵
                  </kbd>
                  Select
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <kbd className="rounded border border-border bg-bg-elevated px-1 py-0.5 text-[10px]">
                    esc
                  </kbd>
                  Close
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
