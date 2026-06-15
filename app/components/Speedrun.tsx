"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { PublicDirectoryEntry } from "@/app/lib/speedrun/load-directory";
import type { DirectoryEntry } from "@/app/lib/speedrun/schema";
import { seedShortlist } from "@/app/lib/speedrun/score-recommendation";
import type { Facets } from "@/app/lib/speedrun/load-facets";
import { ProductNav } from "./ProductNav";
import { Hero } from "./Hero";
import { FilterSidebar } from "./FilterSidebar";
import { FilterSheet } from "./FilterSheet";
import { SearchBar } from "./SearchBar";
import { DirectoryRows } from "./DirectoryRows";
import { ShortlistDrawer } from "./ShortlistDrawer";
import { OnboardingModal } from "./OnboardingModal";
import { Footer } from "./Footer";

const SHORTLIST_STORAGE_KEY = "speedrun_shortlist";
const PREFS_STORAGE_KEY = "speedrun_prefs";

interface StoredShortlist {
  ids: string[];
  reached: string[];
}

function loadStoredShortlist(): StoredShortlist {
  try {
    const raw = localStorage.getItem(SHORTLIST_STORAGE_KEY);
    if (!raw) return { ids: [], reached: [] };
    const parsed = JSON.parse(raw) as Partial<StoredShortlist>;
    return {
      ids: Array.isArray(parsed.ids) ? parsed.ids.filter((v): v is string => typeof v === "string") : [],
      reached: Array.isArray(parsed.reached) ? parsed.reached.filter((v): v is string => typeof v === "string") : [],
    };
  } catch {
    return { ids: [], reached: [] };
  }
}

function persistShortlist(ids: Set<string>, reached: Set<string>) {
  try {
    const payload: StoredShortlist = { ids: [...ids], reached: [...reached] };
    localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* localStorage may be unavailable */
  }
}

export function Speedrun({
  entries,
  facets,
  roastEnabled,
  heroVariant = "default",
  heroTitle,
}: {
  entries: PublicDirectoryEntry[];
  facets: Facets;
  roastEnabled: boolean;
  heroVariant?: "default" | "centered";
  heroTitle?: React.ReactNode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [shortlist, setShortlist] = useState<Set<string>>(new Set());
  const [reached, setReached] = useState<Set<string>>(new Set());
  const [shortlistLoaded, setShortlistLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [prefSector, setPrefSector] = useState("");
  const [prefRegion, setPrefRegion] = useState("");

  // Load persisted preferences from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PREFS_STORAGE_KEY);
      if (stored) {
        const { sector, region } = JSON.parse(stored) as { sector: string; region: string };
        if (sector) setPrefSector(sector);
        if (region) setPrefRegion(region);
      }
    } catch { /* localStorage may be unavailable */ }
  }, []);

  // Load shortlist from localStorage
  useEffect(() => {
    const { ids, reached: reachedIds } = loadStoredShortlist();
    setShortlist(new Set(ids));
    setReached(new Set(reachedIds));
    setShortlistLoaded(true);
  }, []);

  // URL state
  const qRole = searchParams.get("role");
  const qSector = searchParams.get("sector");
  const qRegion = searchParams.get("region");
  const qCohort = searchParams.get("cohort");
  const qSearch = searchParams.get("q") ?? "";
  const qView = searchParams.get("view") as "list" | "grid" | null;

  const selectedRoles = useMemo(() => (qRole ? qRole.split(",").map(Number) : []), [qRole]);
  const selectedSectors = useMemo(() => (qSector ? qSector.split(",") : []), [qSector]);
  const selectedRegions = useMemo(() => (qRegion ? qRegion.split(",") : []), [qRegion]);
  const selectedCohorts = useMemo(() => (qCohort ? qCohort.split(",") : []), [qCohort]);

  const hasFilters =
    selectedRoles.length > 0 ||
    selectedSectors.length > 0 ||
    selectedRegions.length > 0 ||
    selectedCohorts.length > 0;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") params.delete(k);
        else params.set(k, v);
      }
      const str = params.toString();
      router.replace(str ? `/?${str}` : "/", { scroll: false });
    },
    [searchParams, router],
  );

  const toggleFilter = useCallback(
    (key: string, value: string) => {
      const current = searchParams.get(key);
      const values = current ? current.split(",") : [];
      const next = values.includes(value)
        ? values.filter((v) => v !== value)
        : [...values, value];
      updateParams({ [key]: next.length > 0 ? next.join(",") : null });
    },
    [searchParams, updateParams],
  );

  const clearFilters = useCallback(() => {
    updateParams({ role: null, sector: null, region: null, cohort: null, q: null });
  }, [updateParams]);

  const setSearch = useCallback(
    (q: string) => updateParams({ q: q || null }),
    [updateParams],
  );

  const setView = useCallback(
    (v: "list" | "grid") => updateParams({ view: v }),
    [updateParams],
  );

  // Entries arrive pre-shuffled from the server (page.tsx) — stable within
  // each revalidation window, no client-side re-shuffle (would cause a
  // hydration mismatch with the SSR HTML).
  const filtered = useMemo(() => {
    let result = entries;
    if (selectedRoles.length > 0) {
      result = result.filter((e) => selectedRoles.includes(e.referral_strength));
    }
    if (selectedSectors.length > 0) {
      result = result.filter((e) => selectedSectors.includes(e.sector));
    }
    if (selectedRegions.length > 0) {
      result = result.filter((e) => e.region && selectedRegions.includes(e.region));
    }
    if (selectedCohorts.length > 0) {
      result = result.filter((e) => e.cohort && selectedCohorts.includes(e.cohort));
    }
    if (qSearch) {
      const q = qSearch.toLowerCase();
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          (e.current_company && e.current_company.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [entries, selectedRoles, selectedSectors, selectedRegions, selectedCohorts, qSearch]);

  // Shortlist helpers — localStorage-backed, no network
  const toggleShortlist = useCallback(
    (id: string) => {
      setShortlist((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        // Persist with current reached state (closure read via setReached)
        setReached((r) => {
          persistShortlist(next, r);
          return r;
        });
        return next;
      });
    },
    [],
  );

  const removeFromShortlist = useCallback((id: string) => {
    setShortlist((prev) => {
      const next = new Set(prev);
      next.delete(id);
      setReached((r) => {
        const reachedNext = new Set(r);
        reachedNext.delete(id);
        persistShortlist(next, reachedNext);
        return reachedNext;
      });
      return next;
    });
  }, []);

  const toggleReached = useCallback((id: string) => {
    setReached((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setShortlist((s) => {
        persistShortlist(s, next);
        return s;
      });
      return next;
    });
  }, []);

  // Seed shortlist from entries (writes to localStorage, no network)
  const doSeedShortlist = useCallback(
    (sector: string | null, region: string | null) => {
      const fullEntries = entries.map((e) => ({
        ...e,
        referral_strength: e.referral_strength as 1 | 2 | 3 | 4 | 5,
        github_login: null,
        sources: [],
      })) as DirectoryEntry[];
      const seeded = seedShortlist(fullEntries, sector, region);
      if (seeded.length > 0) {
        const ids = new Set(seeded.map((e) => e.id));
        setShortlist(ids);
        setReached((r) => {
          // Drop reached entries that aren't in the new seed
          const trimmed = new Set([...r].filter((id) => ids.has(id)));
          persistShortlist(ids, trimmed);
          return trimmed;
        });
        setDrawerOpen(true);
      }
    },
    [entries],
  );

  // On first visit (no shortlist), seed from saved prefs or prompt for them
  useEffect(() => {
    if (!shortlistLoaded || shortlist.size > 0) return;
    if (prefSector && prefRegion) {
      doSeedShortlist(prefSector, prefRegion);
      return;
    }
    setShowOnboarding(true);
  }, [shortlistLoaded, shortlist.size, prefSector, prefRegion, doSeedShortlist]);

  const handleOnboardingComplete = useCallback(
    (sector: string | null, region: string | null) => {
      setShowOnboarding(false);
      if (sector) setPrefSector(sector);
      if (region) setPrefRegion(region);
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ sector: sector ?? "", region: region ?? "" }));
      } catch { /* localStorage may be unavailable */ }
      doSeedShortlist(sector, region);
    },
    [doSeedShortlist],
  );

  const handlePrefSectorChange = useCallback((s: string) => {
    setPrefSector(s);
    try {
      const stored = localStorage.getItem(PREFS_STORAGE_KEY);
      const prefs = stored ? JSON.parse(stored) as { sector: string; region: string } : { sector: "", region: "" };
      prefs.sector = s;
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch { /* noop */ }
  }, []);

  const handlePrefRegionChange = useCallback((r: string) => {
    setPrefRegion(r);
    try {
      const stored = localStorage.getItem(PREFS_STORAGE_KEY);
      const prefs = stored ? JSON.parse(stored) as { sector: string; region: string } : { sector: "", region: "" };
      prefs.region = r;
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch { /* noop */ }
  }, []);

  const shortlistEntries = useMemo(
    () => entries.filter((e) => shortlist.has(e.id)),
    [entries, shortlist],
  );

  // Active filter chips
  const activeChips = useMemo(() => {
    const chips: { key: string; value: string; label: string }[] = [];
    if (qSearch) chips.push({ key: "q", value: qSearch, label: qSearch });
    for (const r of selectedRoles) {
      const f = facets.role.find((f) => f.value === r);
      if (f) chips.push({ key: "role", value: String(r), label: f.label });
    }
    for (const s of selectedSectors) chips.push({ key: "sector", value: s, label: s });
    for (const r of selectedRegions) chips.push({ key: "region", value: r, label: r });
    for (const c of selectedCohorts) chips.push({ key: "cohort", value: c, label: c });
    return chips;
  }, [qSearch, selectedRoles, selectedSectors, selectedRegions, selectedCohorts, facets.role]);

  const handleShortlistClick = useCallback(() => {
    if (shortlist.size > 0) setDrawerOpen(true);
    else setShowOnboarding(true);
  }, [shortlist.size]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground overflow-x-hidden">
      <ProductNav />

      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-6 pt-20">
        <Hero
          shortlistCount={shortlist.size}
          totalCount={entries.length}
          onShortlistClick={handleShortlistClick}
          roastEnabled={roastEnabled}
          variant={heroVariant}
          titleOverride={heroTitle}
        />

        {/* Main content: sidebar + directory */}
        <div className="flex gap-8 mt-8 md:mt-12">
          {/* Desktop sidebar */}
          <aside className="hidden md:block w-[220px] shrink-0">
            <FilterSidebar
              facets={facets}
              selectedRoles={selectedRoles}
              selectedSectors={selectedSectors}
              selectedRegions={selectedRegions}
              selectedCohorts={selectedCohorts}
              onToggle={toggleFilter}
              onClear={clearFilters}
              hasFilters={hasFilters}
            />
          </aside>

          {/* Directory column */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <SearchBar
                  search={qSearch}
                  onSearchChange={setSearch}
                  view={qView ?? "list"}
                  onViewChange={setView}
                  resultCount={filtered.length}
                  totalCount={entries.length}
                  filterCount={activeChips.length}
                  onFilterClick={() => {}}
                />
              </div>
              <FilterSheet
                facets={facets}
                selectedRoles={selectedRoles}
                selectedSectors={selectedSectors}
                selectedRegions={selectedRegions}
                selectedCohorts={selectedCohorts}
                onToggle={toggleFilter}
                onClear={clearFilters}
                hasFilters={hasFilters}
                resultCount={filtered.length}
                filterCount={activeChips.length}
              />
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {activeChips.map((chip) => (
                  <button
                    key={`${chip.key}-${chip.value}`}
                    onClick={() => chip.key === "q" ? setSearch("") : toggleFilter(chip.key, chip.value)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground hover:border-muted-foreground"
                  >
                    {chip.label}
                    <span className="text-dim">&times;</span>
                  </button>
                ))}
                <button
                  onClick={clearFilters}
                  className="px-2.5 py-1 text-xs text-dim transition-colors hover:text-foreground"
                >
                  clear all
                </button>
              </div>
            )}

            <DirectoryRows
              entries={filtered}
              view={qView ?? "list"}
              shortlist={shortlist}
              onToggleShortlist={toggleShortlist}
            />
          </div>
        </div>

      </main>

      <Footer />

      <ShortlistDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        entries={shortlistEntries}
        reached={reached}
        onToggleReached={toggleReached}
        onRemove={removeFromShortlist}
        sector={prefSector}
        region={prefRegion}
        onSectorChange={handlePrefSectorChange}
        onRegionChange={handlePrefRegionChange}
      />

      {/* Floating shortlist button — show once loaded and there's a shortlist */}
      {shortlistLoaded && !drawerOpen && shortlist.size > 0 && (
        <button
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-6 right-6 z-40 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg transition-all hover:scale-105 hover:shadow-xl"
        >
          my shortlist ({shortlist.size})
        </button>
      )}

      <OnboardingModal
        open={showOnboarding}
        initialSector={prefSector}
        initialRegion={prefRegion}
        onComplete={handleOnboardingComplete}
        onDismiss={() => setShowOnboarding(false)}
      />
    </div>
  );
}
