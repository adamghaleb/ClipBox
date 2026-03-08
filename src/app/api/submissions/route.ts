import { NextResponse } from "next/server";
import { mockSubmissions } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  let submissions = [...mockSubmissions];

  const campaignId = searchParams.get("campaignId");
  if (campaignId) {
    submissions = submissions.filter((s) => s.campaignId === campaignId);
  }

  const status = searchParams.get("status");
  if (status) {
    submissions = submissions.filter((s) => s.status === status);
  }

  submissions.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return NextResponse.json({ submissions, total: submissions.length });
}

export async function POST(request: Request) {
  const body = await request.json();

  const { campaignId, videoUrl, platform, ftcDisclosure, rulesAcknowledged } =
    body;

  if (!campaignId || !videoUrl || !platform) {
    return NextResponse.json(
      { error: "Missing required fields: campaignId, videoUrl, platform" },
      { status: 400 },
    );
  }

  if (!ftcDisclosure || !rulesAcknowledged) {
    return NextResponse.json(
      { error: "Must acknowledge FTC guidelines and submission rules" },
      { status: 400 },
    );
  }

  // Validate URL format
  const urlPatterns: Record<string, RegExp> = {
    TIKTOK: /tiktok\.com/,
    YOUTUBE: /youtube\.com|youtu\.be/,
    INSTAGRAM: /instagram\.com/,
    FACEBOOK: /facebook\.com|fb\.watch/,
  };

  if (!urlPatterns[platform]?.test(videoUrl)) {
    return NextResponse.json(
      { error: `Invalid ${platform} URL` },
      { status: 400 },
    );
  }

  const newSubmission = {
    id: `sub_${Date.now()}`,
    campaignId,
    campaignName: "Campaign",
    userId: "current_user",
    videoUrl,
    platform,
    status: "PENDING_REVIEW" as const,
    createdAt: new Date().toISOString(),
    viewCount: 0,
    estimatedEarnings: 0,
    paidOut: 0,
  };

  return NextResponse.json(newSubmission, { status: 201 });
}
