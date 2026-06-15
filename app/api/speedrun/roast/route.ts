import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { streamText } from "ai";
import { rateLimit } from "@/app/lib/rate-limit";

async function getAnthropicModel() {
  const { createAnthropic } = await import("@ai-sdk/anthropic");
  return createAnthropic()("claude-sonnet-4-5");
}

export const maxDuration = 120;
export const runtime = "nodejs";

/* ------------------------------------------------------------------ */
/*  Load prompt files once at module init (Node.js runtime only)       */
/* ------------------------------------------------------------------ */

const PROMPTS_DIR = path.join(process.cwd(), "data", "prompts");

function readPromptFile(name: string): string {
  try {
    return fs.readFileSync(path.join(PROMPTS_DIR, name), "utf-8");
  } catch {
    return "";
  }
}

const systemPrompt = readPromptFile("pitch-deck-roaster-system-prompt.md");
const cheatSheet = readPromptFile("vc-cheat-sheet-2026.md");

const TONE_REINFORCEMENT = `

---

## CRITICAL: Tone reminder

You are a ROAST COMEDIAN first, VC partner second. The founder came here to get roasted, not to receive a polite investment memo.

Re-read the Tone and Comedic technique sections above. Your output MUST:
- Open with a standup-style joke, not a polite summary
- Include at least 3 actual jokes (specific, observational, escalating) throughout
- Use the Establishment formula: set up something nice, then pull the rug
- Have a closing ZINGER — one devastating line, not a "overall this is promising" summary
- Stay under 500 words. Tight wins. If you're writing an investment memo, you've failed.
- Sound like a Comedy Central roast, not a Y Combinator partner meeting

The founder ASKED for this. Don't hold back. Be funny. Be specific. Be brutal.
`;

const fullSystemPrompt = [
  systemPrompt,
  cheatSheet
    ? `\n\n---\n\n## Reference: VC Cheat Sheet\n\n${cheatSheet}`
    : "\n\n> Note: vc-cheat-sheet-2026.md was not found. Proceeding with internal knowledge at reduced precision.",
  TONE_REINFORCEMENT,
].join("");

/* ------------------------------------------------------------------ */
/*  POST handler                                                       */
/* ------------------------------------------------------------------ */

const MIN_LENGTH = 50;
const MAX_LENGTH = 30_000;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 86_400_000; // 24 hours

export async function POST(request: Request) {
  // Feature flag — roast is disabled by default in the standalone app to
  // avoid AI-cost exposure. Enable only behind a protection layer
  // (Turnstile + Upstash RL + monthly cost cap) — see README.
  if (process.env.SPEEDRUN_ROAST_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Roast is currently unavailable" },
      { status: 503 },
    );
  }

  // Parse and validate input (before rate limit so bad requests don't burn tokens)
  let messages: Array<{ role: string; content: string }>;
  try {
    const body = await request.json();
    messages = body.messages;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const userMessage = messages?.[messages.length - 1]?.content;
  if (
    !userMessage ||
    typeof userMessage !== "string" ||
    userMessage.trim().length < MIN_LENGTH
  ) {
    return NextResponse.json(
      {
        error:
          "paste at least a paragraph of your deck or application. we need something to roast.",
      },
      { status: 400 },
    );
  }
  if (userMessage.length > MAX_LENGTH) {
    return NextResponse.json(
      {
        error:
          "too long — paste the key sections, not the whole novel. 30,000 characters max.",
      },
      { status: 400 },
    );
  }

  // Per-IP rate limit (replaces the previous per-user_id cap). This is
  // in-memory and trivially evadable via VPN/rotating IPs — the env-var
  // gate above is the real protection. When re-enabling roast, layer on
  // Upstash Ratelimit + Turnstile + a monthly cost ceiling.
  const ip = (await headers()).get("x-forwarded-for") ?? "unknown";
  const rl = rateLimit(`roast:${ip}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  if (!rl.ok) {
    return NextResponse.json(
      {
        error:
          "you've used all your roasts for today. come back tomorrow — your deck isn't going anywhere.",
      },
      { status: 429 },
    );
  }

  // Stream Claude Sonnet response
  try {
    const model = await getAnthropicModel();
    const result = streamText({
      model,
      system: fullSystemPrompt,
      messages: [{ role: "user" as const, content: userMessage }],
      maxTokens: 900,
    });

    return result.toTextStreamResponse();
  } catch (err) {
    console.error("[roast] streamText error:", err);
    return NextResponse.json(
      { error: "Failed to generate review. Please try again." },
      { status: 500 },
    );
  }
}
