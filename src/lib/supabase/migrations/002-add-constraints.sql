-- Migration 002: Add constraints, indexes, updated_at columns, and triggers
-- Idempotent — safe to run multiple times
-- Run via Supabase SQL Editor or `supabase db push`

BEGIN;

-- ═══════════════════════════════════════════════════════════
-- 1. NOT NULL constraint on campaigns.owner_id
-- ═══════════════════════════════════════════════════════════
-- Fill any NULL owner_ids before applying (prevents failure on dirty data)
-- If there are orphan campaigns with NULL owner_id, this will fail intentionally
-- so you can decide how to handle them before proceeding.
ALTER TABLE public.campaigns ALTER COLUMN owner_id SET NOT NULL;

-- ═══════════════════════════════════════════════════════════
-- 2. ON DELETE CASCADE on crm_entries.campaign_id
-- ═══════════════════════════════════════════════════════════
-- Drop old FK if it exists, then re-add with CASCADE
DO $$
DECLARE
  fk_name TEXT;
BEGIN
  SELECT conname INTO fk_name
    FROM pg_constraint
   WHERE conrelid = 'public.crm_entries'::regclass
     AND confrelid = 'public.campaigns'::regclass
     AND contype = 'f';

  IF fk_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.crm_entries DROP CONSTRAINT %I', fk_name);
  END IF;

  ALTER TABLE public.crm_entries
    ADD CONSTRAINT crm_entries_campaign_id_fkey
    FOREIGN KEY (campaign_id)
    REFERENCES public.campaigns(id)
    ON DELETE CASCADE;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 3. ON DELETE SET NULL on submissions.reviewed_by
-- ═══════════════════════════════════════════════════════════
DO $$
DECLARE
  fk_name TEXT;
BEGIN
  SELECT conname INTO fk_name
    FROM pg_constraint
   WHERE conrelid = 'public.submissions'::regclass
     AND confrelid = 'public.profiles'::regclass
     AND contype = 'f'
     AND conname LIKE '%reviewed_by%';

  IF fk_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.submissions DROP CONSTRAINT %I', fk_name);
  END IF;

  ALTER TABLE public.submissions
    ADD CONSTRAINT submissions_reviewed_by_fkey
    FOREIGN KEY (reviewed_by)
    REFERENCES public.profiles(id)
    ON DELETE SET NULL;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 4. Compound index on campaign_members(campaign_id, status)
-- ═══════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_campaign_members_campaign_status
  ON public.campaign_members(campaign_id, status);

-- ═══════════════════════════════════════════════════════════
-- 5. Compound index on support_tickets(user_id, status)
-- ═══════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_status
  ON public.support_tickets(user_id, status);

-- ═══════════════════════════════════════════════════════════
-- 6. Index on crm_entries(campaign_id)
-- ═══════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_crm_entries_campaign
  ON public.crm_entries(campaign_id);

-- ═══════════════════════════════════════════════════════════
-- 7. Add updated_at column with DEFAULT now() on ALL tables
-- ═══════════════════════════════════════════════════════════
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'campaigns',
    'submissions',
    'campaign_members',
    'support_tickets',
    'crm_entries',
    'payouts',
    'notifications'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = tbl
         AND column_name = 'updated_at'
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT now()',
        tbl
      );
    END IF;
  END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 8. Trigger function to auto-update updated_at on row change
-- ═══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach the trigger to every table (idempotent via DROP IF EXISTS)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'campaigns',
    'submissions',
    'campaign_members',
    'support_tickets',
    'crm_entries',
    'payouts',
    'notifications'
  ]
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_set_updated_at ON public.%I',
      tbl
    );
    EXECUTE format(
      'CREATE TRIGGER trg_set_updated_at
         BEFORE UPDATE ON public.%I
         FOR EACH ROW
         EXECUTE FUNCTION public.set_updated_at()',
      tbl
    );
  END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 9. CHECK constraint: cpm_rate must be positive on campaigns
-- ═══════════════════════════════════════════════════════════
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'positive_cpm_rate'
  ) THEN
    ALTER TABLE public.campaigns
      ADD CONSTRAINT positive_cpm_rate CHECK (cpm_rate > 0);
  END IF;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 10. DEFAULT 0 on submissions.views (if currently nullable)
-- ═══════════════════════════════════════════════════════════
-- Backfill any existing NULLs before applying NOT NULL
UPDATE public.submissions SET views = 0 WHERE views IS NULL;
ALTER TABLE public.submissions ALTER COLUMN views SET DEFAULT 0;
ALTER TABLE public.submissions ALTER COLUMN views SET NOT NULL;

COMMIT;
