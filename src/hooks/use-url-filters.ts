"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

type FilterValue = string | string[] | undefined;

type FilterConfig = Record<string, FilterValue>;

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Syncs filter state with URL search params for deep linking.
 *
 * Usage:
 *   const { filters, setFilter, setFilters, clearFilters } = useUrlFilters({
 *     platform: [],
 *     sort: "newest",
 *     q: "",
 *     page: "1",
 *   });
 *
 * Reading a filter:
 *   filters.platform  → string[] from URL (e.g. ["tiktok", "youtube"])
 *   filters.sort      → string from URL (e.g. "cpm_desc")
 *
 * Setting:
 *   setFilter("platform", ["tiktok"])
 *   setFilter("sort", "cpm_desc")
 *   setFilters({ platform: ["tiktok"], sort: "cpm_desc" })
 *   clearFilters()
 */
export function useUrlFilters<T extends FilterConfig>(defaults: T) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Read current values from URL, falling back to defaults
  const filters = useMemo(() => {
    const result: Record<string, FilterValue> = {};

    for (const key of Object.keys(defaults)) {
      const defaultVal = defaults[key];
      const urlVal = searchParams.get(key);

      if (Array.isArray(defaultVal)) {
        // Array param: comma-separated in URL
        if (urlVal) {
          result[key] = urlVal.split(",").filter(Boolean);
        } else {
          result[key] = defaultVal;
        }
      } else {
        // String param
        result[key] = urlVal ?? defaultVal;
      }
    }

    return result as T;
  }, [searchParams, defaults]);

  // Build URL and navigate
  const updateUrl = useCallback(
    (newFilters: Record<string, FilterValue>) => {
      const params = new URLSearchParams();

      for (const [key, value] of Object.entries(newFilters)) {
        if (value === undefined || value === "") continue;

        const defaultVal = defaults[key];

        if (Array.isArray(value)) {
          if (value.length > 0) {
            // Only set if different from default
            const defaultArr = Array.isArray(defaultVal) ? defaultVal : [];
            if (
              value.length !== defaultArr.length ||
              !value.every((v, i) => v === defaultArr[i])
            ) {
              params.set(key, value.join(","));
            }
          }
        } else if (value !== defaultVal) {
          params.set(key, value);
        }
      }

      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [defaults, pathname, router],
  );

  // Set a single filter
  const setFilter = useCallback(
    (key: keyof T, value: FilterValue) => {
      const newFilters: Record<string, FilterValue> = {
        ...filters,
        [key]: value,
      };
      // Reset page when changing other filters
      if (key !== "page" && "page" in newFilters) {
        newFilters.page = (defaults as Record<string, FilterValue>).page;
      }
      updateUrl(newFilters);
    },
    [filters, defaults, updateUrl],
  );

  // Set multiple filters at once
  const setFilters = useCallback(
    (updates: Partial<T>) => {
      const newFilters = { ...filters, ...updates };
      updateUrl(newFilters);
    },
    [filters, updateUrl],
  );

  // Clear all filters back to defaults
  const clearFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return { filters, setFilter, setFilters, clearFilters };
}
