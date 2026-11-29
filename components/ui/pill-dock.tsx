"use client";

import { type ReactNode, useCallback } from "react";
import { cn } from "@/lib/utils";

export type PillDockOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
};

type PillDockItemProps<T extends string> = {
  option: PillDockOption<T>;
  selected: boolean;
  onSelect: (value: T) => void;
};

function PillDockItem<T extends string>({
  option,
  selected,
  onSelect,
}: PillDockItemProps<T>) {
  const handleClick = useCallback(() => {
    onSelect(option.value);
  }, [onSelect, option.value]);

  return (
    <button
      aria-checked={selected}
      className="dock__item"
      onClick={handleClick}
      role="radio"
      type="button"
    >
      {option.icon}
      {option.label}
    </button>
  );
}

type PillDockProps<T extends string> = {
  /** Accessible name of the whole group, for example "Theme". */
  label: string;
  options: readonly PillDockOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** An inset capsule of choices with one active (a raised segment). Styles live in styles/surfaces.css. */
export function PillDock<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: PillDockProps<T>) {
  return (
    <div aria-label={label} className={cn("dock", className)} role="radiogroup">
      {options.map((option) => (
        <PillDockItem
          key={option.value}
          onSelect={onChange}
          option={option}
          selected={option.value === value}
        />
      ))}
    </div>
  );
}
