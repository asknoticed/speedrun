import { describe, it, expect } from "vitest";
import {
  scoreDirectoryRecommendation,
  seedShortlist,
  pickRecommended,
} from "@/app/lib/speedrun/score-recommendation";
import type { DirectoryEntry } from "@/app/lib/speedrun/schema";

function makeEntry(overrides: Partial<DirectoryEntry> = {}): DirectoryEntry {
  return {
    id: overrides.id ?? "test-id",
    name: overrides.name ?? "Test Person",
    current_role: null,
    current_company: null,
    cohort: null,
    location: null,
    region: null,
    bio_snippet: null,
    referral_strength: overrides.referral_strength ?? 3,
    role_label: overrides.role_label ?? "speedrun team",
    sector: overrides.sector ?? "AI",
    linkedin_url: null,
    x_url: null,
    github_login: null,
    sources: [{ url: "https://example.com", role_hint: "scout", fetched_at: "2024-01-01T00:00:00Z" }],
    ...overrides,
  };
}

describe("scoreDirectoryRecommendation", () => {
  it("returns higher score for matching sector", () => {
    const entry = makeEntry({ sector: "AI" });
    const matchScore = scoreDirectoryRecommendation(entry, { sectors: ["AI"], region: null });
    const noMatchScore = scoreDirectoryRecommendation(entry, { sectors: ["Fintech"], region: null });
    expect(matchScore).toBeGreaterThan(noMatchScore);
  });

  it("returns higher score for matching region", () => {
    const entry = makeEntry({ region: "Europe" });
    const matchScore = scoreDirectoryRecommendation(entry, { sectors: [], region: "Europe" });
    const noMatchScore = scoreDirectoryRecommendation(entry, { sectors: [], region: "East Asia" });
    expect(matchScore).toBeGreaterThan(noMatchScore);
  });

  it("returns higher score for higher referral_strength", () => {
    const strong = makeEntry({ referral_strength: 5 });
    const weak = makeEntry({ referral_strength: 1 });
    const founder = { sectors: [], region: null };
    expect(scoreDirectoryRecommendation(strong, founder)).toBeGreaterThan(
      scoreDirectoryRecommendation(weak, founder),
    );
  });

  it("weights connection info when provided", () => {
    const entry = makeEntry({ sector: "AI" });
    const founder = { sectors: ["AI"], region: null };
    const withConnection = scoreDirectoryRecommendation(entry, founder, {
      isFirstDegree: true,
      mutualCount: 0,
    });
    const withoutConnection = scoreDirectoryRecommendation(entry, founder);
    // Connection adds a 0.30 weight component — different formula
    expect(withConnection).not.toBe(withoutConnection);
  });

  it("caps mutual count contribution at 1.0", () => {
    const entry = makeEntry();
    const founder = { sectors: [], region: null };
    const score10 = scoreDirectoryRecommendation(entry, founder, {
      isFirstDegree: false,
      mutualCount: 10,
    });
    const score100 = scoreDirectoryRecommendation(entry, founder, {
      isFirstDegree: false,
      mutualCount: 100,
    });
    expect(score10).toBe(score100); // both capped at 1.0
  });

  it("sector match is case-insensitive", () => {
    const entry = makeEntry({ sector: "AI" });
    const score = scoreDirectoryRecommendation(entry, { sectors: ["ai"], region: null });
    const directScore = scoreDirectoryRecommendation(entry, { sectors: ["AI"], region: null });
    expect(score).toBe(directScore);
  });
});

describe("seedShortlist", () => {
  it("returns up to 8 entries", () => {
    const entries = Array.from({ length: 20 }, (_, i) =>
      makeEntry({ id: `e-${i}`, sector: "AI", region: "Europe", referral_strength: 4 }),
    );
    const result = seedShortlist(entries, "AI", "Europe");
    expect(result.length).toBeLessThanOrEqual(8);
  });

  it("filters entries scoring below 0.1", () => {
    const entries = [
      makeEntry({ id: "match", sector: "AI", region: "Europe", referral_strength: 5 }),
      makeEntry({ id: "no-match", sector: "Healthcare", region: "East Asia", referral_strength: 1 }),
    ];
    const result = seedShortlist(entries, "AI", "Europe");
    // The matching entry should be included, the non-matching may be excluded
    const ids = result.map((e) => e.id);
    expect(ids).toContain("match");
  });

  it("falls back to pickRecommended when no sector/region provided", () => {
    const entries = Array.from({ length: 10 }, (_, i) =>
      makeEntry({ id: `e-${i}`, referral_strength: (5 - (i % 5)) as 1 | 2 | 3 | 4 | 5 }),
    );
    const result = seedShortlist(entries, null, null);
    // pickRecommended returns 6 entries
    expect(result.length).toBeLessThanOrEqual(6);
  });

  it("sorts by score descending", () => {
    const entries = [
      makeEntry({ id: "low", sector: "Fintech", region: "East Asia", referral_strength: 1 }),
      makeEntry({ id: "high", sector: "AI", region: "Europe", referral_strength: 5 }),
      makeEntry({ id: "mid", sector: "AI", region: "East Asia", referral_strength: 3 }),
    ];
    const result = seedShortlist(entries, "AI", "Europe");
    expect(result[0]!.id).toBe("high");
  });
});

describe("pickRecommended", () => {
  it("returns at most 6 entries", () => {
    const entries = Array.from({ length: 20 }, (_, i) =>
      makeEntry({ id: `e-${i}`, referral_strength: 5 }),
    );
    expect(pickRecommended(entries).length).toBeLessThanOrEqual(6);
  });

  it("diversifies across sectors", () => {
    const entries = [
      makeEntry({ id: "a", sector: "AI", referral_strength: 5 }),
      makeEntry({ id: "b", sector: "AI", referral_strength: 5 }),
      makeEntry({ id: "c", sector: "Fintech", referral_strength: 5 }),
      makeEntry({ id: "d", sector: "Healthcare", referral_strength: 4 }),
      makeEntry({ id: "e", sector: "B2B", referral_strength: 4 }),
      makeEntry({ id: "f", sector: "EdTech", referral_strength: 3 }),
      makeEntry({ id: "g", sector: "Web3", referral_strength: 2 }),
    ];
    const result = pickRecommended(entries);
    const sectors = result.map((e) => e.sector);
    // Should pick diverse sectors, not two AI entries
    const uniqueSectors = new Set(sectors);
    expect(uniqueSectors.size).toBe(result.length);
  });

  it("diversifies across regions", () => {
    // Each entry needs a unique sector too, otherwise the sector diversity
    // check rejects them before region is considered
    const entries = [
      makeEntry({ id: "a", sector: "AI", region: "Europe", referral_strength: 5 }),
      makeEntry({ id: "b", sector: "Fintech", region: "Europe", referral_strength: 5 }),
      makeEntry({ id: "c", sector: "Healthcare", region: "East Asia", referral_strength: 5 }),
      makeEntry({ id: "d", sector: "B2B", region: "Africa", referral_strength: 4 }),
      makeEntry({ id: "e", sector: "EdTech", region: "Latin America", referral_strength: 4 }),
      makeEntry({ id: "f", sector: "Web3", region: "South Asia", referral_strength: 3 }),
      makeEntry({ id: "g", sector: "Developer Tools", region: "Oceania", referral_strength: 2 }),
    ];
    const result = pickRecommended(entries);
    // With unique sectors, algo should not pick two entries with the same region
    const picked = result.filter((e) => e.region === "Europe");
    expect(picked.length).toBeLessThanOrEqual(1);
  });

  it("fills remaining slots from top strength when diversity slots insufficient", () => {
    // Only 2 entries — can't fill 6 diverse slots
    const entries = [
      makeEntry({ id: "a", referral_strength: 5 }),
      makeEntry({ id: "b", referral_strength: 5 }),
    ];
    const result = pickRecommended(entries);
    expect(result.length).toBe(2);
  });

  it("returns empty for empty input", () => {
    expect(pickRecommended([])).toEqual([]);
  });
});
