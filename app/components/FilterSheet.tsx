"use client";

import { useState } from "react";
import { SlidersHorizontal } from "@phosphor-icons/react/ssr";
import { Button } from "@/app/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/app/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import type { Facets } from "@/app/lib/speedrun/load-facets";
import { CheckItem, ROLE_DOT_COLOR } from "./atoms";

interface FilterSheetProps {
  facets: Facets;
  selectedRoles: number[];
  selectedSectors: string[];
  selectedRegions: string[];
  selectedCohorts: string[];
  onToggle: (key: string, value: string) => void;
  onClear: () => void;
  hasFilters: boolean;
  resultCount: number;
  filterCount: number;
}

export function FilterSheet({
  facets,
  selectedRoles,
  selectedSectors,
  selectedRegions,
  selectedCohorts,
  onToggle,
  onClear,
  hasFilters,
  resultCount,
  filterCount: _filterCount,
}: FilterSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-10 w-10 rounded-lg border-border/50 bg-card/50"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto border-border bg-background">
          <SheetHeader>
            <SheetTitle className="text-sm font-medium">filters</SheetTitle>
          </SheetHeader>

          <Accordion type="multiple" defaultValue={["role"]} className="mt-4">
            <AccordionItem value="role" className="border-border/50">
              <AccordionTrigger className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:no-underline">
                role
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                {facets.role.map((r) => (
                  <CheckItem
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
                  <CheckItem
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
                  <CheckItem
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
                  <CheckItem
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

          <SheetFooter className="mt-4 flex-col gap-3">
            <div className="flex w-full gap-3">
              {hasFilters && (
                <Button variant="ghost" onClick={onClear}>
                  clear all
                </Button>
              )}
              <Button className="flex-1" onClick={() => setOpen(false)}>
                show {resultCount} results
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
