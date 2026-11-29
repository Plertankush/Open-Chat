"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";

type ToggleSwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
};

/** Small on/off switch in the flat style: grey track when off, accent-coloured track when on. */
export function ToggleSwitch({
  checked,
  onCheckedChange,
  label,
  className,
}: ToggleSwitchProps) {
  const handleClick = useCallback(() => {
    onCheckedChange(!checked);
  }, [checked, onCheckedChange]);

  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200",
        checked ? "raised-primary" : "well",
        className
      )}
      onClick={handleClick}
      role="switch"
      type="button"
    >
      <span
        className={cn(
          "absolute size-5 rounded-full transition-all duration-200",
          checked
            ? "translate-x-[1.5rem] bg-primary-foreground"
            : "translate-x-1 bg-muted-foreground"
        )}
      />
    </button>
  );
}
