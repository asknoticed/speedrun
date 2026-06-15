import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { loadEntries } from "@/app/lib/speedrun/load-facets";
import { rateLimit } from "@/app/lib/rate-limit";

export const revalidate = 3600;

export async function GET() {
  const ip = (await headers()).get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(`speedrun-directory:${ip}`, 20, 60_000).ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { entries, facets } = loadEntries();

  return NextResponse.json({ entries, facets });
}
