import type { Metadata } from "next";
import { Suspense } from "react";
import { loadEntries } from "@/app/lib/speedrun/load-facets";
import type { PublicDirectoryEntry } from "@/app/lib/speedrun/load-directory";
import { Speedrun } from "./components/Speedrun";
import "./speedrun.css";

export { type Facets } from "@/app/lib/speedrun/load-facets";

export const revalidate = 3600;

/**
 * Shuffle entries server-side so the directory order is stable within a
 * revalidation window (no client-side re-shuffle → no hydration mismatch).
 * The seed is computed once per server process at module-load (not per
 * render), so the order is idempotent across re-renders and rotates only
 * when a deploy or revalidation spawns a new process.
 */
const SHUFFLE_SEED = Math.floor(Math.random() * 0xffffffff);

function shuffleEntries(entries: PublicDirectoryEntry[], seed: number): PublicDirectoryEntry[] {
  const nameHash = (name: string): number => {
    let h = seed;
    for (let i = 0; i < name.length; i++) {
      h = ((h << 5) - h + name.charCodeAt(i)) | 0;
    }
    return h;
  };
  return entries
    .map((entry) => ({ entry, h: nameHash(entry.name) }))
    .sort((a, b) => a.h - b.h)
    .map(({ entry }) => entry);
}

const SPEEDRUN_BASE_URL = "https://speedrun.noticed.so";

export const metadata: Metadata = {
  title: "how to get noticed by a16z (when you're not in SF)",
  description:
    "an open directory of 835 speedrun alumni, partners, scouts and team. browse or get a shortlist made for you by noticed.",
  alternates: { canonical: SPEEDRUN_BASE_URL },
  openGraph: {
    title: "how to get noticed by a16z (when you're not in SF)",
    description:
      "an open directory of 835 speedrun alumni, partners, scouts and team. browse or get a shortlist made for you by noticed.",
    url: SPEEDRUN_BASE_URL,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "how to get noticed by a16z (when you're not in SF)",
    description:
      "an open directory of 835 speedrun alumni, partners, scouts and team. browse or get a shortlist made for you by noticed.",
  },
};

export default function SpeedrunPage() {
  const { entries, facets } = loadEntries();
  const shuffled = shuffleEntries(entries, SHUFFLE_SEED);
  const roastEnabled = process.env.SPEEDRUN_ROAST_ENABLED === "true";

  return (
    <Suspense>
      <Speedrun
        entries={shuffled}
        facets={facets}
        roastEnabled={roastEnabled}
        heroVariant="centered"
        heroTitle={
          <h1 className="mx-auto max-w-3xl font-display text-5xl leading-[1.1] tracking-[-0.03em] text-foreground sm:text-6xl text-center">
            <span>how to get noticed by a16z</span>
            <span className="block text-muted-foreground">(when you&apos;re not in SF)</span>
          </h1>
        }
      />
    </Suspense>
  );
}
