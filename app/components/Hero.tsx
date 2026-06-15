"use client";

import Link from "next/link";
import { BookmarkSimple, Flame } from "@phosphor-icons/react/ssr";
import { Button } from "@/app/components/ui/button";

interface HeroProps {
  shortlistCount: number;
  totalCount: number;
  onShortlistClick: () => void;
  roastEnabled: boolean;
  variant?: "default" | "centered";
  titleOverride?: React.ReactNode;
}

export function Hero({
  shortlistCount,
  totalCount,
  onShortlistClick,
  roastEnabled,
  variant = "default",
  titleOverride,
}: HeroProps) {
  const centered = variant === "centered";

  const buttonLabel =
    shortlistCount > 0 ? `my shortlist (${shortlistCount})` : "create shortlist";

  return (
    <section className={`pt-12 pb-8 md:pt-16 md:pb-12 ${centered ? "text-center" : ""}`}>
      <p className="font-mono text-xs uppercase tracking-[0.15em] text-dim mb-4">
        for founders applying to SR007
      </p>

      <div>
        {titleOverride ?? (
          <h1 className={`font-display text-4xl leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl md:text-6xl ${centered ? "mx-auto" : ""} max-w-3xl`}>
            get noticed by{" "}
            <span className="font-editorial italic" style={{ fontSize: "1.15em" }}>
              a16z speedrun
            </span>
          </h1>
        )}
      </div>

      <p className={`mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg ${centered ? "mx-auto" : ""}`}>
        an open directory of {totalCount.toLocaleString()} speedrun alumni, partners, scouts and team.
        <br />
        browse or get a shortlist made for you by noticed.
      </p>

      <div className={`mt-8 flex flex-wrap items-center gap-3 ${centered ? "justify-center" : ""}`}>
        <Button
          onClick={onShortlistClick}
          size="lg"
          className="w-[200px] rounded-lg gap-2"
        >
          <BookmarkSimple className="h-4 w-4" />
          {buttonLabel}
        </Button>
        {roastEnabled ? (
          <Button
            variant="outline"
            size="lg"
            className="w-[200px] rounded-lg gap-2"
            asChild
          >
            <Link href="/roast">
              <Flame className="h-4 w-4" />
              roast my deck
            </Link>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="lg"
            className="w-[200px] rounded-lg gap-2"
            disabled
            aria-disabled="true"
            title="coming soon"
          >
            <Flame className="h-4 w-4" />
            roast my deck
          </Button>
        )}
      </div>

    </section>
  );
}
