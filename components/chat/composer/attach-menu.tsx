"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-paths";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type AttachOption = {
  label: string;
  icon: IconName;
  /** Value for the file input's `accept`. Empty means any file. */
  accept: string;
};

const ATTACH_OPTIONS: readonly AttachOption[] = [
  { accept: "image/*", icon: "image", label: "Add photos" },
  { accept: "", icon: "paperclip", label: "Add files" },
];

type AttachMenuItemProps = {
  option: AttachOption;
  onPick: (accept: string) => void;
};

function AttachMenuItem({ option, onPick }: AttachMenuItemProps) {
  const handleSelect = useCallback(() => {
    onPick(option.accept);
  }, [onPick, option.accept]);

  return (
    <DropdownMenuItem className="gap-2.5" onSelect={handleSelect}>
      <Icon className="size-5" name={option.icon} />
      {option.label}
    </DropdownMenuItem>
  );
}

type AttachMenuProps = {
  disabled: boolean;
  /** Opens the file picker for the chosen kind of file. */
  onPick: (accept: string) => void;
};

/** The round "+" button. Opens a small menu above it with the kinds of file you can add. */
export function AttachMenu({ disabled, onPick }: AttachMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="Add attachments"
          disabled={disabled}
          size="icon"
          type="button"
          variant="outline"
        >
          <Icon className="size-5" name="plus" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-48"
        collisionPadding={12}
        side="top"
        sideOffset={8}
      >
        {ATTACH_OPTIONS.map((option) => (
          <AttachMenuItem key={option.label} onPick={onPick} option={option} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
