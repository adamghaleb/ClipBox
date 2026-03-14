-- ClipBox — Supabase Schema
-- Run via Supabase SQL Editor or `supabase db push`

-- ─── Profiles ──────────────────────────────────────────────
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'creator'
    CHECK (role IN ('creator', 'campaign_owner', 'admin')),
  avatar_url TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  content_types TEXT[] DEFAULT '{}',
  game_niches TEXT[] DEFAULT '{}',
  device_platforms TEXT[] DEFAULT '{}',
  reach_tier TEXT NOT NULL DEFAULT 'never_posted'
    CHECK (reach_tier IN ('never_posted', 'sub_1k', '1k_5k', '5k_25k', '25k_100k', '100k_500k', '500k_plus')),
  acquisition_source TEXT DEFAULT '',
  verified_platforms TEXT[] DEFAULT '{}',
  social_links JSONB DEFAULT '{}',
  approval_rate NUMERIC(5,2) DEFAULT 0,
  total_submissions INT DEFAULT 0,
  approved_submissions INT DEFAULT 0,
  available_balance NUMERIC(12,2) DEFAULT 0 CHECK (available_balance >= 0),
  pending_balance NUMERIC(12,2) DEFAULT 0,
  lifetime_earnings NUMERIC(12,2) DEFAULT 0,
  stripe_connected BOOLEAN DEFAULT FALSE,
  profile_public BOOLEAN DEFAULT TRUE,
  show_earnings BOOLEAN DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  flags INT DEFAULT 0,
  join_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_status ON public.profiles(status);

-- ─── Auto-create profile on signup ─────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, role, join_date)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    'creator',  -- ALWAYS creator, never from user input
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── RPC: Atomic Withdrawal ──────────────────────────────
CREATE OR REPLACE FUNCTION public.request_withdrawal(p_amount NUMERIC)
RETURNS UUID AS $$
DECLARE
  v_payout_id UUID;
BEGIN
  IF p_amount < 10 THEN
    RAISE EXCEPTION 'Minimum withdrawal is $10';
  END IF;

  UPDATE public.profiles
  SET available_balance = available_balance - p_amount
  WHERE id = auth.uid()
    AND available_balance >= p_amount;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient balance';
  END IF;

  INSERT INTO public.payouts (user_id, amount, method, status)
  VALUES (auth.uid(), p_amount, 'Stripe Connect', 'pending')
  RETURNING id INTO v_payout_id;

  RETURN v_payout_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── RPC: Atomic Submission Approval ─────────────────────
CREATE OR REPLACE FUNCTION public.approve_submission(p_submission_id UUID, p_cpm_rate NUMERIC)
RETURNS void AS $$
DECLARE
  v_submission RECORD;
  v_earnings NUMERIC;
BEGIN
  -- Get submission details
  SELECT * INTO v_submission FROM public.submissions WHERE id = p_submission_id AND status = 'PENDING';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Submission not found or not pending';
  END IF;

  -- Calculate earnings
  v_earnings := ROUND((v_submission.views / 1000.0) * p_cpm_rate, 2);

  -- Update submission
  UPDATE public.submissions
  SET status = 'APPROVED',
      estimated_earnings = v_earnings,
      reviewed_at = NOW(),
      reviewed_by = auth.uid()
  WHERE id = p_submission_id;

  -- Update user metrics
  UPDATE public.profiles
  SET approved_submissions = approved_submissions + 1,
      approval_rate = ROUND(((approved_submissions + 1)::NUMERIC / GREATEST(total_submissions, 1)) * 100, 1),
      pending_balance = pending_balance + v_earnings
  WHERE id = v_submission.user_id;

  -- Update campaign metrics
  UPDATE public.campaigns
  SET total_paid_out = total_paid_out + v_earnings
  WHERE id = v_submission.campaign_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── RPC: Increment Submission Count ─────────────────────
CREATE OR REPLACE FUNCTION public.increment_submission_count()
RETURNS void AS $$
BEGIN
  UPDATE public.profiles
  SET total_submissions = total_submissions + 1
  WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Campaigns ─────────────────────────────────────────────
CREATE TABLE public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  type TEXT NOT NULL CHECK (type IN ('GAMEPLAY', 'EXISTING_CONTENT', 'SCRIPTED_VOICEOVER', 'LIGHT_INTEGRATION')),
  goal TEXT NOT NULL CHECK (goal IN ('PLAYER_ACQUISITION', 'YOUTUBE_VIEWS', 'BRAND_AWARENESS', 'EVENT_HYPE')),
  status TEXT NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('ACTIVE', 'ENDING_SOON', 'ENDED', 'DRAFT', 'PAUSED')),
  owner_id UUID REFERENCES public.profiles(id),
  owner_name TEXT NOT NULL,
  owner_logo TEXT,
  thumbnail TEXT,
  platforms TEXT[] DEFAULT '{}',
  cpm_rate NUMERIC(10,2) DEFAULT 0,
  total_deposited NUMERIC(12,2) DEFAULT 0,
  total_paid_out NUMERIC(12,2) DEFAULT 0,
  total_views BIGINT DEFAULT 0,
  total_creators INT DEFAULT 0,
  total_submissions INT DEFAULT 0,
  approval_rate NUMERIC(5,2) DEFAULT 0,
  min_views INT DEFAULT 0,
  max_pay_per_clip NUMERIC(10,2) DEFAULT 0,
  max_submissions_per_day INT DEFAULT 3,
  game_category TEXT[] DEFAULT '{}',
  requirements TEXT[] DEFAULT '{}',
  hashtags TEXT[] DEFAULT '{}',
  idea_starters TEXT[] DEFAULT '{}',
  content_links JSONB DEFAULT '[]',
  faq JSONB DEFAULT '[]',
  min_video_length INT DEFAULT 0,
  caption_instructions TEXT DEFAULT '',
  require_application BOOLEAN DEFAULT FALSE,
  require_sound BOOLEAN DEFAULT FALSE,
  require_demographics BOOLEAN DEFAULT FALSE,
  bonus_prize JSONB,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campaigns_status ON public.campaigns(status);
CREATE INDEX idx_campaigns_slug ON public.campaigns(slug);
CREATE INDEX idx_campaigns_owner ON public.campaigns(owner_id);

-- ─── Submissions ───────────────────────────────────────────
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campaign_name TEXT NOT NULL,
  username TEXT NOT NULL,
  video_url TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('TIKTOK', 'YOUTUBE', 'INSTAGRAM', 'FACEBOOK')),
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'FLAGGED')),
  views BIGINT DEFAULT 0,
  estimated_earnings NUMERIC(12,2) DEFAULT 0,
  rejection_reason TEXT,
  flag_reason TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id)
);

CREATE INDEX idx_submissions_campaign ON public.submissions(campaign_id);
CREATE INDEX idx_submissions_user ON public.submissions(user_id);
CREATE INDEX idx_submissions_status ON public.submissions(status);

-- ─── Campaign Members ──────────────────────────────────────
CREATE TABLE public.campaign_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'applied', 'rejected')),
  UNIQUE(campaign_id, user_id)
);

CREATE INDEX idx_members_campaign ON public.campaign_members(campaign_id);
CREATE INDEX idx_members_user ON public.campaign_members(user_id);

-- ─── Payouts ───────────────────────────────────────────────
CREATE TABLE public.payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  method TEXT NOT NULL DEFAULT 'Stripe Connect',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('completed', 'pending', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payouts_user ON public.payouts(user_id);

-- ─── Support Tickets ───────────────────────────────────────
CREATE TABLE public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tickets_user ON public.support_tickets(user_id);
CREATE INDEX idx_tickets_status ON public.support_tickets(status);

-- ─── CRM Entries ───────────────────────────────────────────
CREATE TABLE public.crm_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  brief TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_progress', 'launched', 'closed')),
  campaign_id UUID REFERENCES public.campaigns(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Notifications ─────────────────────────────────────────
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);

-- ═══════════════════════════════════════════════════════════
-- Row Level Security
-- ═══════════════════════════════════════════════════════════

-- ─── Profiles RLS ──────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read any profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ─── Campaigns RLS ─────────────────────────────────────────
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read campaigns"
  ON public.campaigns FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Owners can insert campaigns"
  ON public.campaigns FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own campaigns"
  ON public.campaigns FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id);

-- ─── Submissions RLS ──────────────────────────────────────
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own submissions, admins see all"
  ON public.submissions FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.campaigns
      WHERE id = campaign_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can submit"
  ON public.submissions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins and owners can update submissions"
  ON public.submissions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.campaigns
      WHERE id = campaign_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can read all submissions"
  ON public.submissions FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update any submission"
  ON public.submissions FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ─── Campaign Members RLS ──────────────────────────────────
ALTER TABLE public.campaign_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own memberships"
  ON public.campaign_members FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.campaigns
      WHERE id = campaign_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can join campaigns"
  ON public.campaign_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── Payouts RLS ───────────────────────────────────────────
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own payouts, admins see all"
  ON public.payouts FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can request payouts"
  ON public.payouts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── Support Tickets RLS ──────────────────────────────────
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own tickets, admins see all"
  ON public.support_tickets FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can create tickets"
  ON public.support_tickets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users and admins can update tickets"
  ON public.support_tickets FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ─── CRM Entries RLS ──────────────────────────────────────
ALTER TABLE public.crm_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins only for CRM"
  ON public.crm_entries FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ─── Notifications RLS ────────────────────────────────────
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
