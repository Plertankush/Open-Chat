"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ArchivedRowProps = {
  id: string;
  title: string;
  /** When the chat was started, already written in the person's date format. */
  startedOn: string;
  /** In selection mode the whole row toggles instead of showing the buttons. */
  isSelecting: boolean;
  isSelected: boolean;
  onToggle: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
};

/** One archived chat: its title and date, with Restore and Delete, or a tick when choosing several. */
export function ArchivedRow({
  id,
  title,
  startedOn,
  isSelecting,
  isSelected,
  onToggle,
  onRestore,
  onDelete,
}: ArchivedRowProps) {
  const handleToggle = useCallback(() => onToggle(id), [id, onToggle]);
  const handleRestore = useCallback(() => onRestore(id), [id, onRestore]);
  const handleDelete = useCallback(() => onDelete(id), [id, onDelete]);

  const selectedIcon = isSelected ? "checkCircle" : "circle";

  const details = (
    <>
      <Icon className="size-5 shrink-0" name={isSelecting ? selectedIcon : "chat"} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm">{title}</span>
        <span className="text-muted-foreground text-xs">Started {startedOn}</span>
      </span>
    </>
  );

  if (isSelecting) {
    return (
      <li>
        <button
          aria-pressed={isSelected}
          className={cn(
            "flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/50",
            isSelected && "bg-muted/50"
          )}
          onClick={handleToggle}
          type="button"
        >
          {details}
        </button>
      </li>
    );
  }

  return (
    <li className="flex min-h-14 items-center gap-3 px-4 py-2.5">
      {details}
      <Button onClick={handleRestore} size="sm" variant="outline">
        Restore
      </Button>
      <Button aria-label={`Delete ${title}`} onClick={handleDelete} size="icon-sm" variant="ghost">
        <Icon className="size-4" name="trash" />
      </Button>
    </li>
  );
}
