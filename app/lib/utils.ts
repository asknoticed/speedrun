import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Register the design system's custom type tokens (globals.css @theme) as
// font-sizes. Without this, tailwind-merge doesn't recognise `text-row` /
// `text-label` / etc. as font-sizes, so `cn("text-row", "text-foreground")`
// makes it treat BOTH as text-colors, detect a "conflict", and DROP
// `text-row` — the element then falls back to the inherited 16px. Keep this
// list in sync with the `--text-*` tokens in shared-styles.css.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "title-lg",
            "title",
            "title-sm",
            "display",
            "body",
            "body-sm",
            "row",
            "label",
            "micro",
          ],
        },
      ],
      // Register the custom `border-hairline` (border-width: 0.5px) utilities
      // as border-width classes — all-sides AND every directional variant.
      // Without this, tailwind-merge treats e.g. `border-b-hairline` as an
      // unknown `border-*` and drops it the moment it sees `border-border`
      // (a border-color), so any hairline run through `cn()` silently loses
      // its width and renders 0px (e.g. the relationships table row dividers).
      // Each variant must map to its matching tailwind-merge width group.
      "border-w": ["border-hairline"],
      "border-w-x": ["border-x-hairline"],
      "border-w-y": ["border-y-hairline"],
      "border-w-t": ["border-t-hairline"],
      "border-w-r": ["border-r-hairline"],
      "border-w-b": ["border-b-hairline"],
      "border-w-l": ["border-l-hairline"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
