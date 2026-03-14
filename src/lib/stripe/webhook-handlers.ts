import Stripe from "stripe";
import { getAdminClient } from "./admin-client";
import { withSupabaseRetry } from "@/lib/retry";
import { logError } from "@/lib/logger";

/**
 * Handles `payment_intent.succeeded` — increments a campaign's total_deposited
 * by the payment amount. Expects `campaignId` in the PaymentIntent metadata.
 */
export async function handlePaymentIntentSucceeded(
  event: Stripe.Event,
): Promise<void> {
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  const { campaignId } = paymentIntent.metadata;

  if (!campaignId) {
    logError(
      "handlePaymentIntentSucceeded",
      `missing campaignId in metadata for ${paymentIntent.id}`,
    );
    return;
  }

  const amountInDollars = paymentIntent.amount / 100;
  const supabase = getAdminClient();

  // Fetch current total so we can increment
  const campaign = await withSupabaseRetry(async () =>
    supabase
      .from("campaigns")
      .select("total_deposited")
      .eq("id", campaignId)
      .single(),
  );

  const currentTotal = (campaign as { total_deposited: number })
    .total_deposited;

  await withSupabaseRetry(async () =>
    supabase
      .from("campaigns")
      .update({ total_deposited: currentTotal + amountInDollars })
      .eq("id", campaignId),
  );

  console.log(
    `Campaign ${campaignId} deposited +$${amountInDollars} (new total: $${currentTotal + amountInDollars})`,
  );
}

/**
 * Handles `payout.paid` — marks a payout record as completed.
 * Expects `userId` and `payoutId` in the Payout metadata.
 */
export async function handlePayoutPaid(event: Stripe.Event): Promise<void> {
  const payout = event.data.object as Stripe.Payout;
  const metadata = (payout.metadata ?? {}) as Record<string, string>;
  const { userId, payoutId } = metadata;

  if (!userId || !payoutId) {
    logError(
      "handlePayoutPaid",
      `missing userId or payoutId in metadata for ${payout.id}`,
    );
    return;
  }

  const supabase = getAdminClient();

  await withSupabaseRetry(async () =>
    supabase
      .from("payouts")
      .update({ status: "completed" })
      .eq("id", payoutId)
      .eq("user_id", userId),
  );

  console.log(`Payout ${payoutId} for user ${userId} marked completed`);
}

/**
 * Handles `account.updated` — syncs a Stripe Connect account's
 * `charges_enabled` flag to the profile's `stripe_connected` column.
 */
export async function handleAccountUpdated(event: Stripe.Event): Promise<void> {
  const account = event.data.object as Stripe.Account;
  const stripeAccountId = account.id;
  const chargesEnabled = account.charges_enabled ?? false;

  const supabase = getAdminClient();

  await withSupabaseRetry(async () =>
    supabase
      .from("profiles")
      .update({ stripe_connected: chargesEnabled })
      .eq("stripe_account_id", stripeAccountId),
  );

  console.log(
    `Profile with Stripe account ${stripeAccountId} → stripe_connected=${chargesEnabled}`,
  );
}
