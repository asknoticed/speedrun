import { loadDirectory, toPublicEntry, type PublicDirectoryEntry } from "./load-directory";

export interface Facets {
  role: { value: number; label: string; count: number }[];
  sector: { value: string; count: number }[];
  region: { value: string; count: number }[];
  cohort: { value: string; count: number }[];
}

export function loadEntries(): { entries: PublicDirectoryEntry[]; facets: Facets } {
  const data = loadDirectory();
  const entries = data.map(toPublicEntry);

  // Derive role facets from data — group by referral_strength and use role_label
  const roleMap = new Map<number, { label: string; count: number }>();
  for (const e of data) {
    const existing = roleMap.get(e.referral_strength);
    if (existing) {
      existing.count++;
    } else {
      roleMap.set(e.referral_strength, { label: e.role_label, count: 1 });
    }
  }
  const roles = [...roleMap.entries()].map(([value, { label, count }]) => ({
    value,
    label,
    count,
  }));

  const sectorCounts = new Map<string, number>();
  const regionCounts = new Map<string, number>();
  const cohortCounts = new Map<string, number>();
  for (const e of data) {
    sectorCounts.set(e.sector, (sectorCounts.get(e.sector) ?? 0) + 1);
    if (e.region) regionCounts.set(e.region, (regionCounts.get(e.region) ?? 0) + 1);
    if (e.cohort) cohortCounts.set(e.cohort, (cohortCounts.get(e.cohort) ?? 0) + 1);
  }

  const sortByCount = (m: Map<string, number>) =>
    [...m.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({ value, count }));

  return {
    entries,
    facets: {
      role: roles.filter((r) => r.count > 0).sort((a, b) => b.value - a.value),
      sector: sortByCount(sectorCounts),
      region: sortByCount(regionCounts),
      cohort: sortByCount(cohortCounts),
    },
  };
}
