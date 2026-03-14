"use client";

import { useState, useMemo, useEffect } from "react";

export function usePagination<T>(items: T[], perPage: number = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));

  useEffect(() => {
    setCurrentPage((p) =>
      Math.min(p, Math.max(1, Math.ceil(items.length / perPage))),
    );
  }, [items.length, perPage]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, currentPage, perPage]);

  const canGoBack = currentPage > 1;
  const canGoForward = currentPage < totalPages;

  function goToPage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  function nextPage() {
    if (canGoForward) setCurrentPage((p) => p + 1);
  }

  function prevPage() {
    if (canGoBack) setCurrentPage((p) => p - 1);
  }

  function reset() {
    setCurrentPage(1);
  }

  return {
    items: paginatedItems,
    currentPage,
    totalPages,
    canGoBack,
    canGoForward,
    goToPage,
    nextPage,
    prevPage,
    reset,
    total: items.length,
  };
}
