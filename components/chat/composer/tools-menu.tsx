"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  COMPOSER_TOOLS,
  type ComposerTool,
  type ComposerToolId,
} from "./composer-tools";

type ToolMenuItemProps = {
  tool: ComposerTool;
  selected: boolean;
  onToggle: (id: ComposerToolId) => void;
};

function ToolMenuItem({ tool, selected, onToggle }: ToolMenuItemProps) {
  const handleCheckedChange = useCallback(() => {
    onToggle(tool.id);
  }, [onToggle, tool.id]);

  return (
    <DropdownMenuCheckboxItem
      checked={selected}
      onCheckedChange={handleCheckedChange}
    >
      <Icon className="size-5" name={tool.icon} />
      {tool.label}
    </DropdownMenuCheckboxItem>
  );
}

type ToolsMenuProps = {
  value: ComposerToolId | null;
  onChange: (tool: ComposerToolId | null) => void;
};

/**
 * "Tools" chip. Opens a menu above it (it flips below only if there is no room).
 * Picking the active tool again turns it off. The chip then shows the active tool.
 * The chip shrinks and truncates its label so it never pushes the other controls off a phone screen.
 */
export function ToolsMenu({ value, onChange }: ToolsMenuProps) {
  const active = COMPOSER_TOOLS.find((tool) => tool.id === value);

  const handleToggle = useCallback(
    (id: ComposerToolId) => {
      onChange(id === value ? null : id);
    },
    [onChange, value]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={active ? `Tools: ${active.label}` : "Tools"}
          className={cn(
            "h-9 min-w-9 shrink gap-1.5 rounded-full",
            active ? "px-3 text-brand" : "w-9 px-0 sm:w-auto sm:px-3"
          )}
          type="button"
          variant="outline"
        >
          <Icon
            className="size-5 shrink-0"
            name={active ? active.icon : "sliders"}
          />
          <span className={cn("truncate", !active && "hidden sm:inline")}>
            {active ? active.label : "Tools"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-64"
        collisionPadding={12}
        side="top"
        sideOffset={8}
      >
        {COMPOSER_TOOLS.map((tool) => (
          <ToolMenuItem
            key={tool.id}
            onToggle={handleToggle}
            selected={tool.id === value}
            tool={tool}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
