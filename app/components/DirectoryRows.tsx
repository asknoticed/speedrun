"use client";

import type { PublicDirectoryEntry } from "@/app/lib/speedrun/load-directory";
import { Socials } from "./Socials";

function tagsForPerson(p: { sector: string; cohort: string | null; location: string | null; region: string | null }): string[] {
  const tags: string[] = [];
  if (p.sector && p.sector !== "Other") tags.push(p.sector);
  if (p.cohort) tags.push(p.cohort);
  if (p.location) {
    const city = p.location.split(",")[0]?.trim();
    if (city) tags.push(city);
  } else if (p.region) {
    tags.push(p.region);
  }
  return tags.slice(0, 4);
}
import { RoleBadge, Identity, Tag, AddButton, Bio } from "./atoms";

interface DirectoryRowsProps {
  entries: PublicDirectoryEntry[];
  view: "list" | "grid";
  shortlist: Set<string>;
  onToggleShortlist: (id: string) => void;
}

/* ── Tags row (shared between card and row) ──────────────── */
function TagList({
  entry,
  maxTags = 4,
}: {
  entry: PublicDirectoryEntry;
  maxTags?: number;
}) {
  const tags = tagsForPerson(entry).slice(0, maxTags);

  if (tags.length === 0) {
    return <Tag label="enrich →" variant="dashed" />;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <Tag key={tag} label={tag} />
      ))}
    </div>
  );
}

/* ── ListView ────────────────────────────────────────────── */
function ListView({
  entries,
  shortlist,
  onToggleShortlist,
}: Omit<DirectoryRowsProps, "view">) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border/30 bg-card/30">
      {entries.map((entry, i) => {
        const isShortlisted = shortlist.has(entry.id);
        const isLast = i === entries.length - 1;

        return (
          <div
            key={entry.id}
            className={`directory-row grid items-center gap-x-5 px-5 py-4 ${
              !isLast ? "border-b border-border/20" : ""
            } ${isShortlisted ? "border-l-2 border-l-brand-accent bg-brand-accent/[0.04]" : ""}`}
            style={{
              gridTemplateColumns: "minmax(160px, 200px) 120px 1fr minmax(120px, 200px) auto",
            }}
          >
            {/* Identity */}
            <Identity
              name={entry.name}
              company={entry.current_company}
              socials={
                <Socials
                  linkedinUrl={entry.linkedin_url}
                  xUrl={entry.x_url}
                />
              }
            />

            {/* Role */}
            <RoleBadge label={entry.role_label} />

            {/* Bio */}
            <div className="min-w-0">
              <Bio text={entry.bio_snippet} clamp={2} />
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              <TagList entry={entry} />
            </div>

            {/* Add */}
            <div className="flex justify-end">
              <AddButton
                isShortlisted={isShortlisted}
                onClick={() => onToggleShortlist(entry.id)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── GridView ────────────────────────────────────────────── */
function GridView({
  entries,
  shortlist,
  onToggleShortlist,
}: Omit<DirectoryRowsProps, "view">) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => {
        const isShortlisted = shortlist.has(entry.id);

        return (
          <div
            key={entry.id}
            className={`directory-card group flex min-h-[220px] flex-col rounded-xl border p-4 ${
              isShortlisted
                ? "border-brand-accent/30 bg-brand-accent/[0.04]"
                : "border-border/30 bg-card/30"
            }`}
          >
            {/* Top row: role + add button */}
            <div className="flex items-center justify-between">
              <RoleBadge label={entry.role_label} />
              <AddButton
                isShortlisted={isShortlisted}
                onClick={() => onToggleShortlist(entry.id)}
              />
            </div>

            {/* Identity */}
            <div className="mt-3">
              <Identity
                name={entry.name}
                company={entry.current_company}
                socials={
                  <Socials
                    linkedinUrl={entry.linkedin_url}
                    xUrl={entry.x_url}
                  />
                }
              />
            </div>

            {/* Bio */}
            <div className="mt-2.5 flex-1">
              <Bio text={entry.bio_snippet} clamp={3} />
            </div>

            {/* Tags */}
            <div className="mt-auto border-t border-border/20 pt-3">
              <TagList entry={entry} maxTags={3} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── DirectoryRows ───────────────────────────────────────── */
export function DirectoryRows({
  entries,
  view,
  shortlist,
  onToggleShortlist,
}: DirectoryRowsProps) {
  if (entries.length === 0) {
    return (
      <div className="mt-16 text-center">
        <p className="text-sm text-muted-foreground">
          no results match your filters.
        </p>
        <p className="mt-1 text-xs text-dim">
          try removing some filters or clearing your search.
        </p>
      </div>
    );
  }

  // Mobile always shows grid
  return (
    <>
      {/* Mobile: always grid */}
      <div className="md:hidden">
        <GridView
          entries={entries}
          shortlist={shortlist}
          onToggleShortlist={onToggleShortlist}
        />
      </div>

      {/* Desktop: respect view toggle */}
      <div className="hidden md:block">
        {view === "grid" ? (
          <GridView
            entries={entries}
            shortlist={shortlist}
            onToggleShortlist={onToggleShortlist}
          />
        ) : (
          <ListView
            entries={entries}
            shortlist={shortlist}
            onToggleShortlist={onToggleShortlist}
          />
        )}
      </div>
    </>
  );
}
