import type { DirectoryEntry } from "./schema";

interface FounderProfile {
  sectors: string[];
  region: string | null;
}

interface ConnectionInfo {
  isFirstDegree: boolean;
  mutualCount: number;
}

export function scoreDirectoryRecommendation(
  entry: DirectoryEntry,
  founder: FounderProfile,
  connection?: ConnectionInfo,
): number {
  const influence = (entry.referral_strength - 1) / 4;

  const sectorMatch = founder.sectors.length > 0 && entry.sector
    ? founder.sectors.some((s) => s.toLowerCase() === entry.sector.toLowerCase())
      ? 1.0
      : 0.0
    : 0.0;
  const regionMatch =
    founder.region && entry.region && founder.region === entry.region ? 1.0 : 0.0;
  const relevance = 0.6 * sectorMatch + 0.4 * regionMatch;

  if (connection) {
    const connectionScore = connection.isFirstDegree
      ? 1.0
      : Math.min(1.0, connection.mutualCount / 10);
    return 0.25 * influence + 0.45 * relevance + 0.30 * connectionScore;
  }

  return 0.35 * influence + 0.65 * relevance;
}

export function seedShortlist(
  entries: DirectoryEntry[],
  founderSector: string | null,
  founderRegion: string | null,
): DirectoryEntry[] {
  const founder: FounderProfile = {
    sectors: founderSector ? [founderSector] : [],
    region: founderRegion,
  };

  // If no profile info, fall back to top strength
  if (!founderSector && !founderRegion) {
    return pickRecommended(entries);
  }

  const scored = entries
    .map((entry) => ({
      entry,
      score: scoreDirectoryRecommendation(entry, founder),
    }))
    .filter((s) => s.score > 0.1)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 8).map((s) => s.entry);
}

export function pickRecommended(entries: DirectoryEntry[]): DirectoryEntry[] {
  const sorted = [...entries].sort(
    (a, b) => b.referral_strength - a.referral_strength || a.name.localeCompare(b.name),
  );

  const picks: DirectoryEntry[] = [];
  const usedSectors = new Set<string>();
  const usedRegions = new Set<string>();

  // Pick diverse entries across strength levels
  const targets = [5, 5, 4, 4, 3, 2] as const;
  for (const targetStrength of targets) {
    const candidate = sorted.find(
      (e) =>
        e.referral_strength === targetStrength &&
        !picks.includes(e) &&
        (!e.sector || !usedSectors.has(e.sector)) &&
        (!e.region || !usedRegions.has(e.region)),
    );
    if (candidate) {
      picks.push(candidate);
      if (candidate.sector) usedSectors.add(candidate.sector);
      if (candidate.region) usedRegions.add(candidate.region);
    }
  }

  // If we couldn't fill all slots with diverse picks, fill remaining from top
  if (picks.length < 6) {
    for (const entry of sorted) {
      if (picks.length >= 6) break;
      if (!picks.includes(entry)) picks.push(entry);
    }
  }

  return picks.slice(0, 6);
}
