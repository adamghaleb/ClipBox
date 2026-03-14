/**
 * Shim — re-exports from Supabase-backed store.
 * Kept for backward compatibility. New code should import directly
 * from "@/lib/supabase/db".
 */
export { useDB, useDB as useMockDB } from "@/lib/supabase/db";
export type * from "@/lib/supabase/db";
