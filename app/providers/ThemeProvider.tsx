"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "theme";
const EVENT_NAME = "theme:change";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

let cachedTheme: Theme | null = null;
let cachedResolved: ResolvedTheme | null = null;

function readStoredThemeFresh(): Theme {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* storage unavailable */
  }
  return "system";
}

function getSystemPreference(): ResolvedTheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(theme: Theme): ResolvedTheme {
  return theme === "system" ? getSystemPreference() : theme;
}

function getCachedTheme(): Theme {
  if (cachedTheme === null) cachedTheme = readStoredThemeFresh();
  return cachedTheme;
}

function getCachedResolved(): ResolvedTheme {
  if (cachedResolved === null) cachedResolved = resolveTheme(getCachedTheme());
  return cachedResolved;
}

function invalidateCache() {
  cachedTheme = null;
  cachedResolved = null;
}

function applyResolved(resolved: ResolvedTheme) {
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.style.colorScheme = resolved;
}

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
  /** Lock the resolved theme regardless of stored preference / system pref.
   *  Used by sibling apps (e.g. noticed-speedrun) that need a single fixed
   *  theme rather than the user-toggleable rebrand setup. When set, the
   *  user-facing `setTheme` still writes to storage but `resolvedTheme`
   *  always reflects the forced value. */
  forcedTheme?: ResolvedTheme;
  /** Initial theme when nothing is stored. Defaults to "system". */
  defaultTheme?: Theme;
  /** Allow "system" as a resolvable theme. When false, "system" reads as
   *  the configured defaultTheme instead of tracking the OS preference.
   *  Defaults to true. */
  enableSystem?: boolean;
};

export function ThemeProvider({
  children,
  forcedTheme,
  defaultTheme = "system",
  enableSystem = true,
}: ThemeProviderProps) {
  const subscribe = useCallback((callback: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        invalidateCache();
        callback();
      }
    };
    const onLocal = () => {
      invalidateCache();
      callback();
    };
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT_NAME, onLocal);
    mql.addEventListener("change", onLocal);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(EVENT_NAME, onLocal);
      mql.removeEventListener("change", onLocal);
    };
  }, []);

  const storedTheme = useSyncExternalStore(
    subscribe,
    getCachedTheme,
    () => defaultTheme,
  );
  const storedResolved = useSyncExternalStore(
    subscribe,
    getCachedResolved,
    () => (forcedTheme ?? "light") as ResolvedTheme,
  );

  // forcedTheme pins the rendered theme regardless of storage / system pref.
  // When system tracking is disabled and storage holds "system", fall back
  // to the configured defaultTheme instead of detecting the OS pref.
  const theme: Theme = forcedTheme
    ? forcedTheme
    : storedTheme === "system" && !enableSystem
    ? defaultTheme
    : storedTheme;
  const resolvedTheme: ResolvedTheme = forcedTheme ?? storedResolved;

  // The init script in <head> already applied the correct .dark class
  // pre-hydration. Skip the first post-hydration sync so we don't strip
  // it before the store reflects reality.
  const hasMounted = useRef(false);
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    applyResolved(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next: Theme) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      invalidateCache();
      window.dispatchEvent(new Event(EVENT_NAME));
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
