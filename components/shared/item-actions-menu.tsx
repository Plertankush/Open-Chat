"use client";

import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { NameDialog } from "@/components/shared/name-dialog";
import { getPreferences } from "@/lib/preferences";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ItemActionsMenuProps = {
  /** Current name, shown in the rename box and used in labels. */
  name: string;
  /** What the item is called in dialogs: "file", "artifact". */
  noun: string;
  onOpen: () => void;
  onDownload: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  /** Adds a "Copy content" row when given. */
  onCopy?: () => void;
  /** What happens to the item and what stays, shown in the delete confirmation. */
  deleteNote: string;
};

type OpenDialog = "rename" | "delete" | null;

/** The 3-dot menu of a file-like item (Library file, artifact): Open, Copy, Download, Rename, Delete with a confirmation. */
export function ItemActionsMenu({
  name,
  noun,
  onOpen,
  onDownload,
  onRename,
  onDelete,
  onCopy,
  deleteNote,
}: ItemActionsMenuProps) {
  const [dialog, setDialog] = useState<OpenDialog>(null);

  const handleOpenRename = useCallback(() => setDialog("rename"), []);
  /** Asks first, unless Settings > General > "Confirm before deleting" is off. */
  const handleOpenDelete = useCallback(() => {
    if (getPreferences().confirmDelete) {
      setDialog("delete");
    } else {
      onDelete();
    }
  }, [onDelete]);
  const handleRenameOpenChange = useCallback(
    (open: boolean) => setDialog(open ? "rename" : null),
    []
  );
  const handleDeleteOpenChange = useCallback(
    (open: boolean) => setDialog(open ? "delete" : null),
    []
  );

  return (
    <>
      <DropdownMenu modal>
        <DropdownMenuTrigger asChild>
          <Button aria-label={`Options for ${name}`} size="icon-sm" variant="ghost">
            <Icon className="size-5" name="more" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem onSelect={onOpen}>
            <Icon name="file" />
            <span>Open</span>
          </DropdownMenuItem>
          {onCopy ? (
            <DropdownMenuItem onSelect={onCopy}>
              <Icon name="copy" />
              <span>Copy content</span>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={onDownload}>
            <Icon name="download" />
            <span>Download</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenRename}>
            <Icon name="pencil" />
            <span>Rename</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleOpenDelete} variant="destructive">
            <Icon name="trash" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <NameDialog
        initialName={name}
        label={`${noun} name`}
        onOpenChange={handleRenameOpenChange}
        onSubmit={onRename}
        open={dialog === "rename"}
        submitLabel="Save"
        title={`Rename ${noun}`}
      />

      <AlertDialog onOpenChange={handleDeleteOpenChange} open={dialog === "delete"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {noun}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{name}” {deleteNote}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
