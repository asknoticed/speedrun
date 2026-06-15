import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { loadDirectory, toPublicEntry } from "@/app/lib/speedrun/load-directory";
import { scoreDirectoryRecommendation, pickRecommended } from "@/app/lib/speedrun/score-recommendation";
import { rateLimit } from "@/app/lib/rate-limit";

export async function POST(request: Request) {
  const ip = (await headers()).get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(`speedrun-recommend:${ip}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let sectors: string[] = [];
  let region: string | null = null;

  try {
    const body = await request.json();
    if (Array.isArray(body.sectors)) sectors = body.sectors;
    if (typeof body.region === "string") region = body.region;
  } catch {
    /* use defaults */
  }

  const entries = loadDirectory();

  if (sectors.length === 0 && !region) {
    const recommended = pickRecommended(entries);
    return NextResponse.json({
      recommendations: recommended.map(toPublicEntry),
      founder_profile: { sectors, region },
    });
  }

  const scored = entries
    .map((entry) => ({
      entry,
      score: scoreDirectoryRecommendation(entry, { sectors, region }),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return NextResponse.json({
    recommendations: scored.map((s) => toPublicEntry(s.entry)),
    founder_profile: { sectors, region },
  });
}
