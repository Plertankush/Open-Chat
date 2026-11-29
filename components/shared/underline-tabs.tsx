"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";

type TabProps<T extends string> = {
  tab: T;
  selected: boolean;
  onSelect: (tab: T) => void;
};

function Tab<T extends string>({ tab, selected, onSelect }: TabProps<T>) {
  const handleClick = useCallback(() => {
    onSelect(tab);
  }, [onSelect, tab]);

  return (
    <button
      aria-selected={selected}
      className={cn(
        "-mb-px flex-1 border-b-2 px-3 py-3 font-medium text-sm transition-colors duration-150",
        selected
          ? "border-brand text-brand"
          : "border-transparent text-foreground hover:bg-accent"
      )}
      onClick={handleClick}
      role="tab"
      type="button"
    >
      {tab}
    </button>
  );
}

type UnderlineTabsProps<T extends string> = {
  tabs: readonly T[];
  value: T;
  onChange: (tab: T) => void;
};

/** A row of text tabs with an accent underline under the open one. */
export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
}: UnderlineTabsProps<T>) {
  return (
    <div className="flex border-b" role="tablist">
      {tabs.map((tab) => (
        <Tab key={tab} onSelect={onChange} selected={tab === value} tab={tab} />
      ))}
    </div>
  );
}
