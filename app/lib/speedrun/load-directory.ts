import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DirectoryEntry } from "./schema";

export interface PublicDirectoryEntry {
  id: string;
  name: string;
  current_role: string | null;
  current_company: string | null;
  cohort: string | null;
  location: string | null;
  region: string | null;
  bio_snippet: string | null;
  referral_strength: number;
  role_label: string;
  sector: string;
  linkedin_url: string | null;
  x_url: string | null;
}

let cached: DirectoryEntry[] | null = null;

function loadDirectoryRaw(): DirectoryEntry[] {
  if (cached) return cached;
  const raw = readFileSync(
    join(process.cwd(), "data", "speedrun-directory.json"),
    "utf-8",
  );
  cached = JSON.parse(raw) as DirectoryEntry[];
  return cached;
}

let cachedVisible: DirectoryEntry[] | null = null;

export function loadDirectory(): DirectoryEntry[] {
  if (cachedVisible) return cachedVisible;
  cachedVisible = loadDirectoryRaw().filter(
    (e) => !(e.referral_strength === 1 && !e.linkedin_url && !e.x_url),
  );
  return cachedVisible;
}

export function toPublicEntry(e: DirectoryEntry): PublicDirectoryEntry {
  return {
    id: e.id,
    name: e.name,
    current_role: e.current_role,
    current_company: e.current_company,
    cohort: e.cohort,
    location: e.location,
    region: e.region,
    bio_snippet: e.bio_snippet,
    referral_strength: e.referral_strength,
    role_label: e.role_label,
    sector: e.sector,
    linkedin_url: e.linkedin_url,
    x_url: e.x_url,
  };
}
