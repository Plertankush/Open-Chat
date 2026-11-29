"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";

type FilterChipProps<T extends string> = {
  option: T;
  selected: boolean;
  onSelect: (option: T) => void;
};

function FilterChip<T extends string>({
  option,
  selected,
  onSelect,
}: FilterChipProps<T>) {
  const handleClick = useCallback(() => {
    onSelect(option);
  }, [onSelect, option]);

  return (
    <button
      aria-pressed={selected}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 font-medium text-xs transition-colors duration-150",
        selected
          ? "border-foreground bg-foreground text-background"
          : "border-border hover:bg-accent"
      )}
      onClick={handleClick}
      type="button"
    >
      {option}
    </button>
  );
}

type FilterChipsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (option: T) => void;
  /** Extra classes for the row, for example to match the padding of a dialog. */
  className?: string;
};

/**
 * A row of pill buttons to pick one filter. It scrolls sideways on a narrow screen.
 * `min-w-0 max-w-full` keeps the row as wide as its parent even inside a grid or flex box, so the page never scrolls sideways.
 */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  className,
}: FilterChipsProps<T>) {
  return (
    <div className={cn("-mx-4 flex min-w-0 max-w-[100vw] gap-2 overflow-x-auto px-4 pb-1", className)}>
      {options.map((option) => (
        <FilterChip
          key={option}
          onSelect={onChange}
          option={option}
          selected={option === value}
        />
      ))}
    </div>
  );
}
