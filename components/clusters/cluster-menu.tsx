"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NameDialog } from "@/components/shared/name-dialog";

type ClusterMenuProps = {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => Promise<void>;
};

type OpenDialog = "rename" | "delete" | null;

/** The 3-dot menu of a cluster page: Rename and Delete. */
export function ClusterMenu({ name, onRename, onDelete }: ClusterMenuProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<OpenDialog>(null);

  const handleOpenRename = useCallback(() => setDialog("rename"), []);

  const handleClose = useCallback(() => setDialog(null), []);

  const handleDelete = useCallback(async () => {
    setDialog(null);
    await onDelete();
    toast.success("Cluster deleted");
    router.replace("/clusters");
  }, [onDelete, router]);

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
        <DropdownMenuTrigger asChild>
          <Button aria-label="Cluster options" size="icon-lg" variant="ghost">
            <Icon className="size-5" name="more" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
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
        label="Cluster name"
        onOpenChange={handleRenameOpenChange}
        onSubmit={onRename}
        open={dialog === "rename"}
        submitLabel="Save"
        title="Rename cluster"
      />

      <AlertDialog
        onOpenChange={handleDeleteOpenChange}
        open={dialog === "delete"}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this cluster?</AlertDialogTitle>
            <AlertDialogDescription>
              The cluster with its instructions, memory and files is removed. Its
              chats are not deleted: they stay in your history, just outside
              any cluster.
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
