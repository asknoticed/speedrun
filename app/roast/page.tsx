import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RoastClient } from "./RoastClient";

const SPEEDRUN_BASE_URL = "https://speedrun.noticed.so";

export const metadata: Metadata = {
  title: "roast my deck",
  description:
    "get a brutally honest, AI-powered review of your pitch deck or speedrun application.",
  alternates: { canonical: `${SPEEDRUN_BASE_URL}/roast` },
  openGraph: {
    title: "roast my deck | noticed speedrun",
    description:
      "get a brutally honest, AI-powered review of your pitch deck or speedrun application.",
    url: `${SPEEDRUN_BASE_URL}/roast`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "roast my deck | noticed speedrun",
    description:
      "get a brutally honest, AI-powered review of your pitch deck or speedrun application.",
  },
};

export default function RoastPage() {
  // Roast is gated behind an env var so the public app ships with zero AI-cost
  // exposure. When disabled, redirect to the speedrun home. Flip the flag on
  // only once a protection layer (Turnstile + Upstash RL + cost cap) is in
  // place — see apps/noticed-speedrun/README.md.
  if (process.env.SPEEDRUN_ROAST_ENABLED !== "true") {
    redirect("/");
  }

  return <RoastClient />;
}
