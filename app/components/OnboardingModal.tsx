"use client";

import { useState, useEffect } from "react";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { SECTORS, REGIONS } from "@/app/lib/speedrun/schema";

interface OnboardingModalProps {
  open: boolean;
  initialSector?: string;
  initialRegion?: string;
  onComplete: (sector: string | null, region: string | null) => void;
  onDismiss: () => void;
}

export function OnboardingModal({
  open,
  initialSector = "",
  initialRegion = "",
  onComplete,
  onDismiss,
}: OnboardingModalProps) {
  const [sector, setSector] = useState<string>(initialSector);
  const [region, setRegion] = useState<string>(initialRegion);

  // Sync when modal opens with new initial values (e.g. returning user)
  useEffect(() => {
    if (open) {
      setSector(initialSector);
      setRegion(initialRegion);
    }
  }, [open, initialSector, initialRegion]);

  const bothSelected = sector !== "" && region !== "";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onDismiss(); }}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            create shortlist
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            we&apos;ll match you with the most relevant people in the speedrun
            network.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-4">
          <div>
            <label
              htmlFor="sr-sector"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              industry <span className="text-brand-accent">*</span>
            </label>
            <select
              id="sr-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">select industry...</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sr-region"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              location <span className="text-brand-accent">*</span>
            </label>
            <select
              id="sr-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">select region...</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={() => onComplete(sector || null, region || null)}
            disabled={!bothSelected}
            size="lg"
            className="mt-2 w-full rounded-lg"
          >
            show my matches
          </Button>
          <button
            onClick={() => onComplete(null, null)}
            className="text-xs text-dim transition-colors hover:text-muted-foreground"
          >
            skip — show top people instead
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
