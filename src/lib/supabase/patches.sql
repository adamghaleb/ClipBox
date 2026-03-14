-- ClipBox — SQL Patches
-- Run in order via Supabase SQL Editor
-- Generated: 2026-03-10
-- ═══════════════════════════════════════════════════════════

-- ─── P0-3: Hardcode Role in Trigger ─────────────────────
-- Fix: ALWAYS set role to 'creator', never from user input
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

-- ─── P0-5: Atomic Withdrawal RPC ────────────────────────
-- Prevent negative balance
ALTER TABLE public.profiles ADD CONSTRAINT positive_balance CHECK (available_balance >= 0);

-- Atomic withdrawal function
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

-- ─── P1-2: Admin RLS Policies ───────────────────────────
-- Admins can update any profile (for suspend user, etc.)
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Admins can read all submissions
CREATE POLICY "Admins can read all submissions"
  ON public.submissions FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Admins can update any submission (for approval/rejection)
CREATE POLICY "Admins can update any submission"
  ON public.submissions FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ─── P2-7: Atomic Submission Approval ───────────────────
-- Atomic submission approval with metrics update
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

-- Atomic submission count increment
CREATE OR REPLACE FUNCTION public.increment_submission_count()
RETURNS void AS $$
BEGIN
  UPDATE public.profiles
  SET total_submissions = total_submissions + 1
  WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
