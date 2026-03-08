import { NextResponse } from "next/server";
import { mockCampaigns } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  let campaigns = [...mockCampaigns];

  // Filter by status
  const status = searchParams.get("status");
  if (status) {
    campaigns = campaigns.filter((c) => c.status === status);
  }

  // Filter by type
  const type = searchParams.get("type");
  if (type) {
    campaigns = campaigns.filter((c) => c.type === type);
  }

  // Filter by goal
  const goal = searchParams.get("goal");
  if (goal) {
    campaigns = campaigns.filter((c) => c.goal === goal);
  }

  // Filter by platform
  const platform = searchParams.get("platform");
  if (platform) {
    campaigns = campaigns.filter((c) =>
      c.platforms.includes(
        platform as "TIKTOK" | "YOUTUBE" | "INSTAGRAM" | "FACEBOOK",
      ),
    );
  }

  // Filter by game category
  const category = searchParams.get("category");
  if (category) {
    campaigns = campaigns.filter((c) => c.gameCategories.includes(category));
  }

  // Search by name
  const search = searchParams.get("search");
  if (search) {
    const query = search.toLowerCase();
    campaigns = campaigns.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.ownerName.toLowerCase().includes(query),
    );
  }

  // Sort
  const sort = searchParams.get("sort") || "newest";
  switch (sort) {
    case "highest_cpm":
      campaigns.sort((a, b) => b.cpmRate - a.cpmRate);
      break;
    case "most_views":
      campaigns.sort((a, b) => b.totalViews - a.totalViews);
      break;
    case "least_competitive":
      campaigns.sort((a, b) => a.totalCreators - b.totalCreators);
      break;
    case "ending_soon":
      campaigns.sort(
        (a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime(),
      );
      break;
    case "newest":
    default:
      campaigns.sort(
        (a, b) =>
          new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
      );
  }

  return NextResponse.json({ campaigns, total: campaigns.length });
}
