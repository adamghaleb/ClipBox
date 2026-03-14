-- Performance indexes for common queries
-- Run via Supabase SQL Editor or `supabase db push`

-- Submissions: speed up filtering by review/submit timestamps
CREATE INDEX IF NOT EXISTS idx_submissions_reviewed_at ON public.submissions(reviewed_at);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON public.submissions(submitted_at);

-- Submissions: composite index for campaign + status lookups (e.g. pending per campaign)
CREATE INDEX IF NOT EXISTS idx_submissions_campaign_status ON public.submissions(campaign_id, status);

-- Payouts: speed up chronological listing
CREATE INDEX IF NOT EXISTS idx_payouts_created_at ON public.payouts(created_at);

-- Campaigns: speed up lookups by owner name
CREATE INDEX IF NOT EXISTS idx_campaigns_owner_name ON public.campaigns(owner_name);

-- Constraints for data integrity
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'positive_min_length'
  ) THEN
    ALTER TABLE public.campaigns ADD CONSTRAINT positive_min_length CHECK (min_video_length >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'positive_max_subs'
  ) THEN
    ALTER TABLE public.campaigns ADD CONSTRAINT positive_max_subs CHECK (max_submissions_per_day >= 1);
  END IF;
END $$;
