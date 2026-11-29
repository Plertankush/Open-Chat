"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useMemories } from "@/hooks/use-memories";
import { useRegionalFormat } from "@/hooks/use-regional-format";
import { addMemory, clearMemories, deleteMemory, type MemoryItem, updateMemory } from "@/lib/memory";
import { MemoryDialog } from "./memory-dialog";
import { SettingsAction } from "./ui/settings-action";
import { SettingsConfirmDialog } from "./ui/settings-confirm-dialog";
import { SettingsEmptyState } from "./ui/settings-empty-state";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsToggle } from "./ui/settings-toggle";

type MemoryRowProps = {
  memory: MemoryItem;
  onEdit: (memory: MemoryItem) => void;
  onDelete: (memory: MemoryItem) => void;
};

/** One saved memory with its dates and Edit / Delete buttons. */
function MemoryRow({ memory, onEdit, onDelete }: MemoryRowProps) {
  const format = useRegionalFormat();
  const handleEdit = useCallback(() => onEdit(memory), [memory, onEdit]);
  const handleDelete = useCallback(() => onDelete(memory), [memory, onDelete]);
  const wasEdited = memory.updatedAt !== memory.createdAt;

  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="break-words text-sm">{memory.text}</p>
        <p className="text-muted-foreground text-xs">
          Added {format.date(new Date(memory.createdAt))}
          {wasEdited ? ` · Updated ${format.date(new Date(memory.updatedAt))}` : ""}
        </p>
      </div>
      <Button aria-label="Edit memory" onClick={handleEdit} size="icon-sm" variant="ghost">
        <Icon className="size-5" name="pencil" />
      </Button>
      <Button aria-label="Delete memory" onClick={handleDelete} size="icon-sm" variant="ghost">
        <Icon className="size-5" name="trash" />
      </Button>
    </div>
  );
}

type OpenDialog = { kind: "add" } | { kind: "edit"; memory: MemoryItem } | { kind: "delete"; memory: MemoryItem } | { kind: "clear" } | null;

/** Memory page: turn memory on or off, add, edit and delete what Planwise remembers, or clear it all. */
export function MemorySection() {
  const memories = useMemories();
  const [dialog, setDialog] = useState<OpenDialog>(null);

  const handleAdd = useCallback(() => setDialog({ kind: "add" }), []);
  const handleEdit = useCallback((memory: MemoryItem) => setDialog({ kind: "edit", memory }), []);
  const handleAskDelete = useCallback((memory: MemoryItem) => setDialog({ kind: "delete", memory }), []);
  const handleAskClear = useCallback(() => setDialog({ kind: "clear" }), []);
  const handleClose = useCallback(() => setDialog(null), []);

  const handleSave = useCallback(
    (text: string) => {
      if (dialog?.kind === "edit") {
        updateMemory(dialog.memory.id, text);
      } else {
        addMemory(text);
      }
    },
    [dialog]
  );

  const handleDelete = useCallback(() => {
    if (dialog?.kind === "delete") {
      deleteMemory(dialog.memory.id);
      toast.success("Memory deleted");
    }
  }, [dialog]);

  const handleClear = useCallback(() => {
    clearMemories();
    toast.success("All memories cleared");
  }, []);

  const isMemoryDialog = dialog?.kind === "add" || dialog?.kind === "edit";

  return (
    <>
      <SettingsPageIntro>Manage information Planwise remembers about you.</SettingsPageIntro>

      <SettingsSection title="Memory status">
        <SettingsToggle
          description="Planwise uses the memories below to answer in a way that fits you. Notes inside a Cluster belong to that Cluster and are not shown here."
          prefKey="memoryEnabled"
          title="Use memory"
        />
      </SettingsSection>

      <SettingsSection title="Saved memories">
        {memories.length === 0 ? (
          <SettingsEmptyState
            description="Add something Planwise should know about you, like your work or how you like answers."
            icon="bookmark"
            title="Nothing remembered yet"
          />
        ) : (
          memories.map((memory) => (
            <MemoryRow key={memory.id} memory={memory} onDelete={handleAskDelete} onEdit={handleEdit} />
          ))
        )}
        <SettingsAction label="Add memory" onClick={handleAdd} title="Add a memory" />
      </SettingsSection>

      <SettingsSection title="Manage memory">
        <SettingsAction
          description={`${memories.length} saved. Deleting your chat history does not delete memories, and the other way round.`}
          destructive
          disabled={memories.length === 0}
          label="Clear all"
          onClick={handleAskClear}
          title="Clear all memories"
        />
      </SettingsSection>

      <MemoryDialog
        initialText={dialog?.kind === "edit" ? dialog.memory.text : ""}
        onOpenChange={handleClose}
        onSubmit={handleSave}
        open={isMemoryDialog}
        title={dialog?.kind === "edit" ? "Edit memory" : "Add memory"}
      />
      <SettingsConfirmDialog
        confirmLabel="Delete"
        description="This memory is deleted for good. Your chats stay."
        onConfirm={handleDelete}
        onOpenChange={handleClose}
        open={dialog?.kind === "delete"}
        title="Delete this memory?"
      />
      <SettingsConfirmDialog
        confirmLabel="Clear all"
        description={`All ${memories.length} memories are deleted for good. Your chats, files and Cluster notes stay.`}
        onConfirm={handleClear}
        onOpenChange={handleClose}
        open={dialog?.kind === "clear"}
        title="Clear all memories?"
      />
    </>
  );
}
