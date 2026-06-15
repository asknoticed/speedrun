"use client";

import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { cn } from "@/app/lib/utils";

/**
 * Assistant message renderer. Uses `prose` (Tailwind Typography) tuned in
 * shared-styles.css so links, code, tables, and quotes pick up the
 * mission theme tokens in both light and dark. `max-w-none` lets the
 * message fill the bubble; `prose-sm` keeps density conversational.
 */
export function ChatMarkdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none font-sans",
        "prose-p:my-1 prose-p:leading-snug prose-p:font-sans",
        "prose-pre:my-2 prose-pre:rounded-md prose-pre:px-3 prose-pre:py-2 prose-pre:text-[12px]",
        "prose-code:rounded-sm prose-code:border prose-code:border-border prose-code:bg-background/60 prose-code:px-1 prose-code:py-px prose-code:text-[12px] prose-code:font-mono prose-code:before:content-[''] prose-code:after:content-['']",
        "prose-pre:prose-code:border-0 prose-pre:prose-code:bg-transparent prose-pre:prose-code:p-0",
        "prose-headings:font-sans",
        "prose-h1:text-base prose-h2:text-[15px] prose-h3:text-sm prose-h4:text-sm",
        "prose-ul:my-1 prose-ul:list-disc prose-ul:pl-5",
        "prose-ol:my-1 prose-ol:list-decimal prose-ol:pl-5",
        "prose-li:my-0 prose-li:pl-0 marker:text-muted-foreground",
        "prose-blockquote:font-sans prose-blockquote:border-border prose-blockquote:not-italic",
        "prose-table:font-sans prose-table:text-[12px]",
        "prose-a:text-brand-accent prose-a:no-underline hover:prose-a:underline",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
