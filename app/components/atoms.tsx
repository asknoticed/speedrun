"use client";

import { Plus } from "@phosphor-icons/react/ssr";

/* ── Role color mapping ──────────────────────────────────── */
export const ROLE_DOT_COLOR: Record<string, string> = {
  "speedrun gp": "var(--role-gp)",
  "speedrun team": "var(--role-team)",
  scout: "var(--role-scout)",
  alum: "var(--role-alum)",
  "a16z / other": "var(--role-other)",
};

/* ── RoleBadge ───────────────────────────────────────────── */
export function RoleBadge({ label }: { label: string }) {
  const dotColor = ROLE_DOT_COLOR[label] ?? "var(--role-other)";

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
      <span
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: dotColor }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

/* ── Identity ────────────────────────────────────────────── */
export function Identity({
  name,
  company,
  socials,
}: {
  name: string;
  company: string | null;
  socials?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="min-w-0 truncate text-sm font-medium text-foreground">
          {name}
        </span>
        <span className="shrink-0">{socials}</span>
      </div>
      {company ? (
        <p className="mt-0.5 truncate text-xs text-dim">{company}</p>
      ) : (
        <p className="mt-0.5 truncate text-xs italic text-dim font-editorial">
          no company on file
        </p>
      )}
    </div>
  );
}

/* ── Tag ─────────────────────────────────────────────────── */
export function Tag({
  label,
  variant = "default",
}: {
  label: string;
  variant?: "default" | "sr" | "dashed";
}) {
  const base =
    "inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[10px] leading-none";

  if (variant === "dashed") {
    return (
      <span
        className={`${base} border border-dashed border-border/60 text-dim`}
      >
        {label}
      </span>
    );
  }

  if (variant === "sr") {
    return (
      <span className={`${base} bg-transparent text-dim`}>{label}</span>
    );
  }

  return (
    <span className={`${base} bg-secondary text-muted-foreground`}>
      {label}
    </span>
  );
}

/* ── AddButton ───────────────────────────────────────────── */
export function AddButton({
  isShortlisted,
  onClick,
}: {
  isShortlisted: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-all ${
        isShortlisted
          ? "border-brand-accent/40 bg-brand-accent/15 text-brand-accent"
          : "border-border/50 bg-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground"
      }`}
      aria-label={
        isShortlisted ? "Remove from shortlist" : "Add to shortlist"
      }
    >
      {isShortlisted ? (
        <>
          <span className="text-brand-accent">&#10003;</span>
          <span>added</span>
        </>
      ) : (
        <>
          <Plus className="h-3 w-3" />
          <span>add</span>
        </>
      )}
    </button>
  );
}

/* ── CheckItem ──────────────────────────────────────────── */
export function CheckItem({
  label,
  count,
  checked,
  onClick,
  compact,
  dotColor,
}: {
  label: string;
  count: number;
  checked: boolean;
  onClick: () => void;
  compact?: boolean;
  dotColor?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-md px-2 text-left text-sm transition-colors hover:bg-secondary ${compact ? "py-1.5" : "py-2"}`}
    >
      <span className={`inline-flex items-center gap-1.5 ${checked ? "text-foreground" : "text-muted-foreground"}`}>
        {checked && <span className="text-brand-accent">&#10003;</span>}
        {dotColor && (
          <span
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: dotColor }}
            aria-hidden="true"
          />
        )}
        {label}
      </span>
      <span className="font-mono text-xs text-dim">{count}</span>
    </button>
  );
}

/* ── Bio ─────────────────────────────────────────────────── */
export function Bio({
  text,
  clamp = 3,
}: {
  text: string | null;
  clamp?: 2 | 3;
}) {
  if (!text) {
    return (
      <p className="text-xs italic text-dim font-editorial">
        no bio
      </p>
    );
  }

  return (
    <p
      className={`text-xs leading-relaxed text-dim ${clamp === 2 ? "line-clamp-2" : "line-clamp-3"}`}
    >
      {text}
    </p>
  );
}
