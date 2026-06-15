"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import type { Facets } from "@/app/lib/speedrun/load-facets";
import { CheckItem, ROLE_DOT_COLOR } from "./atoms";

interface FilterSidebarProps {
  facets: Facets;
  selectedRoles: number[];
  selectedSectors: string[];
  selectedRegions: string[];
  selectedCohorts: string[];
  onToggle: (key: string, value: string) => void;
  onClear: () => void;
  hasFilters: boolean;
}

export function FilterSidebar({
  facets,
  selectedRoles,
  selectedSectors,
  selectedRegions,
  selectedCohorts,
  onToggle,
  onClear,
  hasFilters,
}: FilterSidebarProps) {
  return (
    <div className="sticky top-24">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-xs uppercase tracking-[0.1em] text-dim">
          filter
        </span>
        {hasFilters && (
          <button
            onClick={onClear}
            className="text-xs text-dim transition-colors hover:text-foreground"
          >
            clear all
          </button>
        )}
      </div>

      <Accordion type="multiple" defaultValue={["role"]}>
        <AccordionItem value="role" className="border-border/50">
          <AccordionTrigger className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:no-underline">
            role
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            {facets.role.map((r) => (
              <CheckItem compact
                key={r.value}
                label={r.label}
                count={r.count}
                checked={selectedRoles.includes(r.value)}
                onClick={() => onToggle("role", String(r.value))}
                dotColor={ROLE_DOT_COLOR[r.label] ?? "var(--role-other)"}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="sector" className="border-border/50">
          <AccordionTrigger className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:no-underline">
            sector
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            {facets.sector.map((s) => (
              <CheckItem compact
                key={s.value}
                label={s.value}
                count={s.count}
                checked={selectedSectors.includes(s.value)}
                onClick={() => onToggle("sector", s.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="region" className="border-border/50">
          <AccordionTrigger className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:no-underline">
            region
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            {facets.region.map((r) => (
              <CheckItem compact
                key={r.value}
                label={r.value}
                count={r.count}
                checked={selectedRegions.includes(r.value)}
                onClick={() => onToggle("region", r.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="cohort" className="border-border/50">
          <AccordionTrigger className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:no-underline">
            cohort
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            {facets.cohort.map((c) => (
              <CheckItem compact
                key={c.value}
                label={c.value}
                count={c.count}
                checked={selectedCohorts.includes(c.value)}
                onClick={() => onToggle("cohort", c.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Opt-out link */}
      <div className="mt-6 border-t border-border/30 pt-4">
        <a
          href="mailto:optout@noticed.so?subject=remove%20me%20from%20speedrun%20directory"
          className="text-xs text-dim no-underline transition-colors hover:text-muted-foreground"
        >
          remove me from this list
        </a>
      </div>
    </div>
  );
}
