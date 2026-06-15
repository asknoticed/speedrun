"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Flame, Copy, Check, ArrowCounterClockwise } from "@phosphor-icons/react/ssr";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { ProductNav } from "../components/ProductNav";
import { ChatMarkdown } from "@/app/components/ChatMarkdown";

/* ------------------------------------------------------------------ */
/*  Loading quips — rotate every few seconds while waiting             */
/* ------------------------------------------------------------------ */

const LOADING_QUIPS = [
  "reading your deck with one eyebrow raised...",
  "checking if your TAM is actually addressable...",
  "googling your competitors...",
  "looking for the moat...",
  "counting how many times you said 'AI'...",
  "cross-referencing with 10,000 funded decks...",
  "deciding if this is a feature or a company...",
  "checking if your unit economics unit...",
  "wondering who your first 10 customers are...",
  "preparing brutally honest feedback...",
  "calibrating the roast intensity...",
  "almost done — just sharpening the knives...",
];

export function RoastClient() {
  const outputRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [roastResult, setRoastResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quipIndex, setQuipIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Rotate loading quips
  useEffect(() => {
    if (!isLoading) return;
    setQuipIndex(0);
    const interval = setInterval(() => {
      setQuipIndex((prev) => (prev + 1) % LOADING_QUIPS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isLoading]);

  // Scroll to output when result appears
  useEffect(() => {
    if (roastResult && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [roastResult]);

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isLoading || input.trim().length < 50) return;

      setIsLoading(true);
      setRoastResult(null);
      setError(null);

      try {
        const { data } = await axios.post<string>(
          "/api/speedrun/roast",
          { messages: [{ role: "user", content: input.trim() }] },
          { responseType: "text", transformResponse: [(d) => d] },
        );

        // The server uses `toTextStreamResponse()` which emits plain UTF-8
        // text — not the AI SDK data stream format. Axios buffers it into
        // a single string, so use it directly.
        if (data && data.length > 0) {
          setRoastResult(data);
        } else {
          setError("No review generated. Please try again.");
        }
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.data) {
          try {
            const body = JSON.parse(err.response.data as string);
            setError(body?.error || "something went wrong. try again.");
          } catch {
            setError("something went wrong. try again.");
          }
        } else {
          setError("something went wrong. try again.");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading],
  );

  const copyToClipboard = useCallback(async () => {
    if (!roastResult) return;
    try {
      await navigator.clipboard.writeText(roastResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: do nothing
    }
  }, [roastResult]);

  // Determine which view to show
  const showForm = !isLoading && !roastResult;
  const showLoading = isLoading;
  const showResult = !isLoading && roastResult;

  // Only show minimum hint after the user has started typing meaningfully
  const showMinHint = input.trim().length > 0 && input.trim().length < 50;

  return (
    <>
      <ProductNav />

      <main className="mx-auto max-w-2xl px-4 sm:px-6 pt-28 pb-16">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-display text-5xl tracking-[-0.03em] text-foreground sm:text-6xl">
            roast my deck
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-muted-foreground">
            paste your pitch deck or speedrun application below. noticed will give you a brutally honest, mildly hilarious review. we don&apos;t store anything.
          </p>
        </div>

        {/* ── Input form ── */}
        {showForm && (
          <form onSubmit={onSubmit} className="mt-10">
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-3.5 w-3.5 text-brand-accent/60" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    your deck
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {input.trim().length > 0 && (
                    <>
                      {input.length.toLocaleString()} chars
                      {showMinHint && (
                        <span className="text-destructive">
                          {" "}— min 50
                        </span>
                      )}
                    </>
                  )}
                </span>
              </div>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`paste your deck content here...\n\ne.g. your problem statement, solution, market size, team, traction, the ask — whatever you've got.`}
                className="min-h-[200px] max-h-[400px] overflow-y-auto border-0 bg-transparent p-0 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Button variant="secondary" size="lg" className="gap-2" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  back
                </Link>
              </Button>
              <Button
                type="submit"
                size="lg"
                disabled={input.trim().length < 50}
                className="gap-2"
              >
                <Flame className="h-4 w-4" />
                roast it
              </Button>
            </div>
          </form>
        )}

        {/* ── Loading state ── */}
        {showLoading && (
          <div className="mt-16 flex flex-col items-center text-center">
            <div className="relative">
              <Flame className="h-16 w-16 text-brand-accent animate-pulse [animation-duration:2s]" />
              <Flame className="absolute inset-0 h-16 w-16 text-brand-accent/30 blur-md animate-pulse [animation-duration:2s] [animation-delay:300ms]" />
            </div>
            <p className="mt-8 font-mono text-base text-muted-foreground animate-fade-in">
              {LOADING_QUIPS[quipIndex]}
            </p>
            <div className="mt-8 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}

        {/* ── Error display ── */}
        {error && (
          <div className="mt-6 rounded-lg border border-destructive/50 bg-destructive/5 px-4 py-3">
            <p className="text-sm text-destructive">
              {error}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setError(null);
                setRoastResult(null);
              }}
            >
              try again
            </Button>
          </div>
        )}

        {/* ── Result ── */}
        {showResult && (
          <div ref={outputRef} className="mt-10">
            <div className="rounded-xl border border-border border-t-2 border-t-brand-accent/30 bg-card p-6 sm:p-8">
              {/* Result header */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-3.5 w-3.5 text-brand-accent" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand-accent">
                    your roast
                  </span>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      copy
                    </>
                  )}
                </button>
              </div>

              <div className="h-px bg-border/60 -mx-6 sm:-mx-8 mb-6" />

              <ChatMarkdown>
                {roastResult}
              </ChatMarkdown>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Button variant="secondary" size="sm" className="gap-2" asChild>
                <Link href="/">
                  <ArrowLeft className="h-3 w-3" />
                  back
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  setRoastResult(null);
                  setCopied(false);
                  setInput("");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <ArrowCounterClockwise className="h-3 w-3" />
                start over
              </Button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
