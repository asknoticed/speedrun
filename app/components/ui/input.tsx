import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";

type InputProps = ComponentProps<"input">;

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-8 w-full rounded-md border-hairline border-input bg-card px-2.5 text-row text-foreground outline-none transition-colors",
        "placeholder:text-content-tertiary",
        "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
