"use client";

import { useCallback } from "react";
import type { ProjectFolder } from "@/lib/projects/types";
import { cn } from "@/lib/utils";
import { FolderIllustration } from "./folder-illustration";

type FolderCardProps = {
  folder: ProjectFolder;
  fileCount: number;
  onOpen: (folderId: string) => void;
};

/** Card for one folder in the main area: picture, name and number of files. */
export function FolderCard({ folder, fileCount, onOpen }: FolderCardProps) {
  const handleClick = useCallback(() => {
    onOpen(folder.id);
  }, [folder.id, onOpen]);

  return (
    <button
      className={cn(
        "raised-card flex w-full min-w-0 flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors hover:bg-accent/60"
      )}
      onClick={handleClick}
      type="button"
    >
      <FolderIllustration className="h-20 w-full" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-semibold text-sm">{folder.name}</span>
        <span className="text-muted-foreground text-xs">
          {fileCount} {fileCount === 1 ? "File" : "Files"}
        </span>
      </span>
    </button>
  );
}
