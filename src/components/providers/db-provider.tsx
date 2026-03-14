"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useDB } from "@/lib/supabase/db";

export function DBProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useDB((s) => s.hydrate);

  useEffect(() => {
    hydrate();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, _session) => {
      // Re-hydrate on login/logout/token refresh
      if (
        _event === "SIGNED_IN" ||
        _event === "SIGNED_OUT" ||
        _event === "TOKEN_REFRESHED"
      ) {
        hydrate();
      }
    });

    return () => subscription.unsubscribe();
  }, [hydrate]);

  return <>{children}</>;
}
