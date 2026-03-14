"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useDB } from "@/lib/supabase/db";
import type { User, UserRole } from "@/lib/supabase/db";

/**
 * Auth guard hook. Redirects to /login if not authenticated.
 * Optionally checks for a required role and redirects to /dashboard if not matched.
 * Preserves the current path as a redirect parameter.
 *
 * Returns { currentUser, hydrated, isAuthenticated, ready } — components
 * should render null or a skeleton when !ready.
 */
export function useProtectedRoute(requiredRole?: UserRole): {
  currentUser: User | null;
  hydrated: boolean;
  isAuthenticated: boolean;
  ready: boolean;
} {
  const router = useRouter();
  const pathname = usePathname();
  const currentUser = useDB((s) => s.currentUser);
  const isAuthenticated = useDB((s) => s.isAuthenticated);
  const hydrated = useDB((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) return;

    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // Role-based guard: redirect to dashboard if user doesn't have required role
    if (requiredRole && currentUser && currentUser.role !== requiredRole) {
      router.push("/dashboard");
    }
  }, [hydrated, isAuthenticated, currentUser, requiredRole, router, pathname]);

  const roleOk = !requiredRole || currentUser?.role === requiredRole;

  return {
    currentUser,
    hydrated,
    isAuthenticated,
    ready: hydrated && isAuthenticated && !!currentUser && roleOk,
  };
}
