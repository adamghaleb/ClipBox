import { NextResponse } from "next/server";
import { mockPayouts } from "@/lib/mock-data";

export async function GET() {
  const payoutData = {
    availableBalance: 494.0,
    pendingBalance: 196.6,
    lifetimeEarnings: 1246.0,
    minimumWithdrawal: 10.0,
    payouts: mockPayouts,
  };

  return NextResponse.json(payoutData);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { amount } = body;

  if (!amount || amount < 10) {
    return NextResponse.json(
      { error: "Minimum withdrawal is $10.00" },
      { status: 400 },
    );
  }

  if (amount > 494.0) {
    return NextResponse.json(
      { error: "Insufficient available balance" },
      { status: 400 },
    );
  }

  const payout = {
    id: `pay_${Date.now()}`,
    amount,
    status: "PROCESSING",
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(payout, { status: 201 });
}
