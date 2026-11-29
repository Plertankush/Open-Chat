"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SortMenuProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (option: T) => void;
};

/** "Sort: Recent" button that opens the list of ways to order a page's items. */
export function SortMenu<T extends string>({ options, value, onChange }: SortMenuProps<T>) {
  const handleChange = useCallback(
    (next: string) => {
      const option = options.find((candidate) => candidate === next);
      if (option) {
        onChange(option);
      }
    },
    [onChange, options]
  );

  return (
    <DropdownMenu modal>
      <DropdownMenuTrigger asChild>
        <Button className="h-9 w-fit gap-2 text-sm" variant="outline">
          <Icon className="size-4" name="sliders" />
          {value}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        <DropdownMenuRadioGroup onValueChange={handleChange} value={value}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
