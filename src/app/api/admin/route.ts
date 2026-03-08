import { NextResponse } from "next/server";
import { mockCampaigns, platformStats } from "@/lib/mock-data";

export async function GET() {
  const totalDeposited = mockCampaigns.reduce(
    (sum, c) => sum + c.totalDeposited,
    0,
  );
  const totalFees = mockCampaigns.reduce((sum, c) => sum + c.platformFee, 0);
  const totalPaidOut = mockCampaigns.reduce(
    (sum, c) => sum + c.totalPaidOut,
    0,
  );
  const totalCreators = new Set(mockCampaigns.map((c) => c.totalCreators)).size;

  return NextResponse.json({
    campaigns: mockCampaigns.map((c) => ({
      id: c.id,
      name: c.name,
      status: c.status,
      ownerName: c.ownerName,
      totalDeposited: c.totalDeposited,
      totalPaidOut: c.totalPaidOut,
      totalViews: c.totalViews,
      totalCreators: c.totalCreators,
      flaggedSubmissions: Math.floor(Math.random() * 5),
    })),
    revenue: {
      daily: totalFees * 0.03,
      weekly: totalFees * 0.15,
      allTime: totalFees,
    },
    totalDeposited,
    totalPaidOut,
    totalCreators: platformStats.totalCreators,
    activeFraudFlags: 3,
    newRegistrations: 47,
    openSupportTickets: 12,
  });
}
