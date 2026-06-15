"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MagnifyingGlass, ListBullets, SquaresFour } from "@phosphor-icons/react/ssr";
import { Input } from "@/app/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/app/components/ui/toggle-group";

interface SearchBarProps {
  search: string;
  onSearchChange: (q: string) => void;
  view: "list" | "grid";
  onViewChange: (v: "list" | "grid") => void;
  resultCount: number;
  totalCount: number;
  filterCount: number;
  onFilterClick: () => void;
}

export function SearchBar({
  search,
  onSearchChange,
  view,
  onViewChange,
  resultCount,
  totalCount,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localSearch, setLocalSearch] = useState(search);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync external search changes (e.g. chip removal) to local state
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const debouncedSearch = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSearchChange(value);
      }, 250);
    },
    [onSearchChange],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (value: string) => {
    setLocalSearch(value);
    debouncedSearch(value);
  };

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <MagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim pointer-events-none" />
        <Input
          ref={inputRef}
          value={localSearch}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="search by name or company..."
          className="sr-search-input h-10 rounded-lg border-border/30 bg-background !pl-10 !pr-20 text-sm placeholder:text-dim transition-colors focus:bg-card/40 focus:border-border/50"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-dim pointer-events-none">
          {resultCount === totalCount
            ? totalCount.toLocaleString()
            : `${resultCount} / ${totalCount.toLocaleString()}`}
        </span>
      </div>

      {/* View toggle — hidden on mobile (forced grid) */}
      <div className="hidden md:flex">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && onViewChange(v as "list" | "grid")}
        >
          <ToggleGroupItem
            value="list"
            aria-label="List view"
            className="h-10 w-10 rounded-lg border border-border/50 bg-card/50"
          >
            <ListBullets className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="grid"
            aria-label="Grid view"
            className="h-10 w-10 rounded-lg border border-border/50 bg-card/50"
          >
            <SquaresFour className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}
