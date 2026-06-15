"use client";

import { X } from "@phosphor-icons/react/ssr";
import { Socials } from "./Socials";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/app/components/ui/sheet";
import { SECTORS, REGIONS } from "@/app/lib/speedrun/schema";
import type { PublicDirectoryEntry } from "@/app/lib/speedrun/load-directory";

interface ShortlistDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: PublicDirectoryEntry[];
  reached: Set<string>;
  onToggleReached: (id: string) => void;
  onRemove: (id: string) => void;
  sector: string;
  region: string;
  onSectorChange: (s: string) => void;
  onRegionChange: (r: string) => void;
}

export function ShortlistDrawer({
  open,
  onOpenChange,
  entries,
  reached,
  onToggleReached,
  onRemove,
  sector,
  region,
  onSectorChange,
  onRegionChange,
}: ShortlistDrawerProps) {
  const reachedCount = entries.filter((e) => reached.has(e.id)).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-border bg-background sm:max-w-md"
      >
        <SheetHeader>
          <SheetTitle className="text-base font-medium">
            my scout shortlist
          </SheetTitle>
          {entries.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {reachedCount}/{entries.length} reached
            </p>
          )}
        </SheetHeader>

        <div className="mt-6 flex-1 overflow-y-auto">
          {entries.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-muted-foreground">
                your shortlist is empty.
              </p>
              <p className="mt-1 text-xs text-dim">
                tap + on any person to add them here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {entries.map((entry) => {
                const isReached = reached.has(entry.id);

                return (
                  <div key={entry.id} className="flex items-start gap-3 py-3">
                    <input
                      type="checkbox"
                      checked={isReached}
                      onChange={() => onToggleReached(entry.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-brand-accent"
                      aria-label={`Mark ${entry.name} as contacted`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-sm font-medium ${isReached ? "text-dim line-through" : "text-foreground"}`}>
                          {entry.name}
                        </span>
                        <Socials linkedinUrl={entry.linkedin_url} xUrl={entry.x_url} />
                      </div>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {[entry.role_label, entry.sector, entry.region].filter(Boolean).join(" · ")}
                      </span>
                    </div>

                    <button
                      onClick={() => onRemove(entry.id)}
                      className="shrink-0 text-dim transition-colors hover:text-foreground"
                      aria-label={`Remove ${entry.name} from shortlist`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Preferences */}
        <div className="mt-auto shrink-0 border-t border-border/30 pt-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-dim">
            about you
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={sector}
              onChange={(e) => onSectorChange(e.target.value)}
              className="flex-1 rounded-md border border-border/50 bg-secondary px-2 py-1.5 text-xs text-foreground outline-none"
            >
              <option value="">industry...</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              className="flex-1 rounded-md border border-border/50 bg-secondary px-2 py-1.5 text-xs text-foreground outline-none"
            >
              <option value="">location...</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
