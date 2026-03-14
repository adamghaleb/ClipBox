"use client";

import { useState, useMemo } from "react";

export type SortDirection = "asc" | "desc";

export function useSort<T>(
  items: T[],
  defaultField?: keyof T,
  defaultDir: SortDirection = "desc",
) {
  const [sortField, setSortField] = useState<keyof T | undefined>(defaultField);
  const [sortDir, setSortDir] = useState<SortDirection>(defaultDir);

  const sortedItems = useMemo(() => {
    if (!sortField) return items;
    return [...items].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let cmp = 0;
      if (typeof aVal === "string" && typeof bVal === "string") {
        cmp = aVal.localeCompare(bVal);
      } else if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [items, sortField, sortDir]);

  function toggleSort(field: keyof T) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  return { items: sortedItems, sortField, sortDir, toggleSort };
}
