"use client";

import { useState } from "react";
import Link from "next/link";
import { List, X } from "@phosphor-icons/react/ssr";
import { Button } from "@/app/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/app/components/ui/sheet";

export function ProductNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 pt-4">
        <nav className="flex items-center justify-between rounded-xl border border-border/50 bg-background/80 px-5 py-3 backdrop-blur-xl">
          <Link
            href="/"
            className="font-display text-2xl tracking-[-0.04em] text-foreground no-underline transition-opacity hover:opacity-70"
          >
            noticed
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-6 sm:flex">
            <a
              href="https://asknoticed.com/faq"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground no-underline transition-colors hover:text-foreground"
            >
              faq
            </a>
            <Button asChild size="sm" variant="default" className="rounded-lg text-xs">
              <a href="https://asknoticed.com/" target="_blank" rel="noopener noreferrer">
                early access
              </a>
            </Button>
          </div>

          {/* Mobile hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="sm:hidden">
              <button className="text-muted-foreground transition-colors hover:text-foreground" aria-label="List">
                {open ? <X className="h-5 w-5" /> : <List className="h-5 w-5" />}
              </button>
            </SheetTrigger>
            <SheetContent side="top" className="border-border bg-background pt-16">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="flex flex-col gap-4">
                <a
                  href="https://asknoticed.com/faq"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground no-underline transition-colors hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  faq
                </a>
                <Button asChild size="sm" variant="default" className="w-fit rounded-lg text-xs">
                  <a href="https://asknoticed.com/" target="_blank" rel="noopener noreferrer">
                    early access
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}
