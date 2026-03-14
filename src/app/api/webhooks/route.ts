import { NextResponse } from "next/server";
import Stripe from "stripe";
import {
  handlePaymentIntentSucceeded,
  handlePayoutPaid,
  handleAccountUpdated,
} from "@/lib/stripe/webhook-handlers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Stripe webhook handler
export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event);
        break;
      case "payout.paid":
        await handlePayoutPaid(event);
        break;
      case "account.updated":
        await handleAccountUpdated(event);
        break;
      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
