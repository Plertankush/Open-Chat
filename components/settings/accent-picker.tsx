"use client";

import { useCallback } from "react";
import { ACCENT_OPTIONS, type AccentOption } from "@/lib/accents";
import type { AccentName } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { type ThemeChoice, ThemePreview } from "./theme-preview";

type AccentChoiceProps = {
  option: AccentOption;
  /** Name shown under the picture. The plain choice is Black on light and White on dark. */
  label: string;
  theme: ThemeChoice;
  selected: boolean;
  onSelect: (value: AccentName) => void;
};

function AccentChoice({
  option,
  label,
  theme,
  selected,
  onSelect,
}: AccentChoiceProps) {
  const handleClick = useCallback(() => {
    onSelect(option.value);
  }, [onSelect, option.value]);

  return (
    <div className="flex flex-col gap-2">
      <button
        aria-checked={selected}
        aria-label={label}
        className={cn(
          "aspect-[4/3] rounded-xl p-[3px] outline-none transition-shadow duration-150",
          selected
            ? "ring-2 ring-foreground"
            : "ring-1 ring-border hover:ring-foreground/40"
        )}
        onClick={handleClick}
        role="radio"
        title={label}
        type="button"
      >
        <ThemePreview accent={option.value} theme={theme} />
      </button>
      <span className="text-center font-medium text-[13px]">
        {label}
        {option.isDefault ? " (Default)" : ""}
      </span>
    </div>
  );
}

type AccentPickerProps = {
  value: AccentName;
  onChange: (value: AccentName) => void;
  /** Theme being chosen right now. The pictures are drawn in it, even before it is saved. */
  theme: ThemeChoice;
};

/** Accent choices as little pictures of the app: the gradient (default), Orange, and Black or White. */
export function AccentPicker({ value, onChange, theme }: AccentPickerProps) {
  return (
    <div aria-label="Accent color" className="grid grid-cols-3 gap-3" role="radiogroup">
      {ACCENT_OPTIONS.map((option) => (
        <AccentChoice
          label={
            option.value === "none"
              ? theme === "dark"
                ? "White"
                : "Black"
              : option.label
          }
          onSelect={onChange}
          option={option}
          selected={value === option.value}
          theme={theme}
          key={option.value}
        />
      ))}
    </div>
  );
}
