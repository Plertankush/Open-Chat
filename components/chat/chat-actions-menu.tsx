"use client";

import {
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  useCallback,
  useState,
} from "react";
import { ClusterPickerDialog } from "@/components/clusters/cluster-picker-dialog";
import { ExportMenuItems } from "@/components/shared/export-menu-items";
import { Icon } from "@/components/icons/icon";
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
import { getPreferences } from "@/lib/preferences";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useChatActions } from "@/hooks/use-chat-actions";
import type { Chat } from "@/lib/db/schema";
import type { ExportFormat } from "@/lib/export-content";

type ChatActionsMenuProps = {
  chat: Pick<Chat, "id" | "title" | "pinned" | "clusterId">;
  /** The button that opens the menu. */
  children: ReactNode;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
};

type OpenDialog = "rename" | "delete" | "cluster" | null;

/** The menu behind every chat's 3-dot button (sidebar and chat header): Share, Rename, Pin, Move to cluster, Archive, Export, Delete. */
export function ChatActionsMenu({
  chat,
  children,
  align = "end",
  side = "bottom",
}: ChatActionsMenuProps) {
  const actions = useChatActions();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [draftTitle, setDraftTitle] = useState(chat.title);

  const closeDialog = useCallback(() => setDialog(null), []);

  const handleShare = useCallback(() => {
    actions.share(chat.id);
  }, [actions, chat.id]);

  const handleOpenRename = useCallback(() => {
    setDraftTitle(chat.title);
    setDialog("rename");
  }, [chat.title]);

  const handleTogglePin = useCallback(() => {
    actions.togglePin(chat);
  }, [actions, chat]);

  const handleArchive = useCallback(() => {
    actions.archive(chat.id);
  }, [actions, chat.id]);

  const handleExport = useCallback(
    (format: ExportFormat) => {
      actions.exportChat(chat, format);
    },
    [actions, chat]
  );

  const handleOpenCluster = useCallback(() => setDialog("cluster"), []);

  const handleClusterOpenChange = useCallback(
    (open: boolean) => setDialog(open ? "cluster" : null),
    []
  );


  const handleRenameSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const title = draftTitle.trim();
      if (title) {
        actions.rename(chat.id, title);
      }
      closeDialog();
    },
    [actions, chat.id, closeDialog, draftTitle]
  );

  const handleDraftChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraftTitle(event.target.value);
    },
    []
  );

  const handleDelete = useCallback(() => {
    actions.remove(chat.id);
    closeDialog();
  }, [actions, chat.id, closeDialog]);

  /** Asks first, unless Settings > General > "Confirm before deleting" is off. */
  const handleOpenDelete = useCallback(() => {
    if (getPreferences().confirmDelete) {
      setDialog("delete");
    } else {
      handleDelete();
    }
  }, [handleDelete]);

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
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="min-w-44" side={side}>
          <DropdownMenuItem onSelect={handleShare}>
            <Icon name="share" />
            <span>Share</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenRename}>
            <Icon name="pencil" />
            <span>Rename</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleTogglePin}>
            <Icon name="pin" />
            <span>{chat.pinned ? "Unpin" : "Pin"}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleOpenCluster}>
            <Icon name="clusters" />
            <span>Move to cluster</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleArchive}>
            <Icon name="archive" />
            <span>Archive</span>
          </DropdownMenuItem>
          <ExportMenuItems onExport={handleExport} />
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleOpenDelete} variant="destructive">
            <Icon name="trash" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ClusterPickerDialog
        chat={chat}
        onOpenChange={handleClusterOpenChange}
        open={dialog === "cluster"}
      />

      <Dialog onOpenChange={handleRenameOpenChange} open={dialog === "rename"}>
        <DialogContent>
          <form className="flex flex-col gap-4" onSubmit={handleRenameSubmit}>
            <DialogHeader>
              <DialogTitle>Rename chat</DialogTitle>
            </DialogHeader>
            <Input
              aria-label="Chat title"
              autoFocus
              maxLength={120}
              onChange={handleDraftChange}
              value={draftTitle}
            />
            <DialogFooter>
              <Button onClick={closeDialog} type="button" variant="outline">
                Cancel
              </Button>
              <Button disabled={!draftTitle.trim()} type="submit">
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={handleDeleteOpenChange}
        open={dialog === "delete"}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. The chat and its messages will be removed
              from this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
