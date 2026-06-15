"use client";

import { Separator } from "@/app/components/ui/separator";

export function Footer() {
  return (
    <footer className="mt-20 w-full max-w-[1180px] mx-auto px-4 sm:px-6 pb-24 md:pb-8">
      <Separator className="bg-border/50" />
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dim">
        <span>built by noticed</span>
        <span>&middot;</span>
        <a
          href="mailto:hello@noticed.so?subject=suggest%20a%20name%20for%20speedrun%20directory"
          className="no-underline transition-colors hover:text-muted-foreground"
        >
          send suggestions
        </a>
        <span>&middot;</span>
        <a
          href="mailto:optout@noticed.so?subject=remove%20me%20from%20speedrun%20directory"
          className="no-underline transition-colors hover:text-muted-foreground"
        >
          remove me
        </a>
        <span>&middot;</span>
        <span>last updated may 12, 2026</span>
      </div>
    </footer>
  );
}
