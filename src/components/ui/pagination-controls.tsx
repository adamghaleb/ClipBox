"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

/**
 * Renders Previous / page numbers / Next buttons.
 * Style matches existing Button component (rounded-xl, brand colors).
 */
export function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  // Build page number array with ellipsis
  function getPageNumbers(): (number | "...")[] {
    const pages: (number | "...")[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  }

  const canGoBack = currentPage > 1;
  const canGoForward = currentPage < totalPages;

  return (
    <div className="flex items-center justify-center gap-1">
      {/* Previous */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!canGoBack}
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-medium transition-all duration-200",
          "active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
          canGoBack
            ? "bg-bg-elevated text-text-primary hover:bg-bg-card-hover hover:border-border-strong border border-transparent"
            : "opacity-40 pointer-events-none bg-bg-elevated text-text-muted border border-transparent",
        )}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Page numbers */}
      {getPageNumbers().map((page, i) =>
        page === "..." ? (
          <span
            key={`ellipsis-${i}`}
            className="inline-flex h-9 w-9 items-center justify-center text-sm text-text-muted"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-medium transition-all duration-200",
              "active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
              page === currentPage
                ? "bg-brand text-white shadow-md shadow-brand/10"
                : "bg-bg-elevated text-text-primary hover:bg-bg-card-hover border border-transparent",
            )}
          >
            {page}
          </button>
        ),
      )}

      {/* Next */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!canGoForward}
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-medium transition-all duration-200",
          "active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
          canGoForward
            ? "bg-bg-elevated text-text-primary hover:bg-bg-card-hover hover:border-border-strong border border-transparent"
            : "opacity-40 pointer-events-none bg-bg-elevated text-text-muted border border-transparent",
        )}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
