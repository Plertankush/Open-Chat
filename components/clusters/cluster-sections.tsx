"use client";

import {
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { Icon, type IconName } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ClusterFile } from "@/lib/db/schema";
import { formatFileSize } from "@/lib/format-file-size";
import { generateUUID } from "@/lib/utils";

export function SectionCard({
  icon,
  title,
  hint,
  status,
  children,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  /** Small label next to the title, for example "Active". */
  status?: string;
  children: ReactNode;
}) {
  return (
    <section className="raised-card flex gap-3 rounded-2xl p-4">
      <Icon className="mt-0.5 size-6 shrink-0" name={icon} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col">
          <h2 className="flex items-center gap-2 font-semibold text-base">
            {title}
            {status ? (
              <span className="rounded-full bg-brand/10 px-2 py-0.5 font-medium text-brand text-xs">
                {status}
              </span>
            ) : null}
          </h2>
          {hint ? <p className="text-muted-foreground text-sm">{hint}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

type InstructionsCardProps = {
  instructions: string;
  onSave: (instructions: string) => void;
};

/** What every chat in the cluster should follow. Edited in a small dialog. */
export function InstructionsCard({ instructions, onSave }: InstructionsCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(instructions);

  const handleOpen = useCallback(() => {
    setDraft(instructions);
    setIsOpen(true);
  }, [instructions]);

  const handleDraftChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(event.target.value);
    },
    []
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSave(draft.trim());
      setIsOpen(false);
    },
    [draft, onSave]
  );

  const handleClose = useCallback(() => setIsOpen(false), []);

  const handleClear = useCallback(() => {
    onSave("");
    toast.success("Instructions cleared");
  }, [onSave]);

  return (
    <SectionCard
      hint="How every chat in this cluster should answer."
      icon="file"
      status={instructions ? "Active" : undefined}
      title="Instructions"
    >
      {instructions ? (
        <p className="line-clamp-4 whitespace-pre-wrap text-sm">{instructions}</p>
      ) : null}
      <div className="flex gap-4">
        <button
          className="w-fit font-medium text-brand text-sm"
          onClick={handleOpen}
          type="button"
        >
          {instructions ? "Edit instructions" : "Add instructions"}
        </button>
        {instructions ? (
          <button
            className="w-fit font-medium text-muted-foreground text-sm"
            onClick={handleClear}
            type="button"
          >
            Clear
          </button>
        ) : null}
      </div>

      <Dialog onOpenChange={setIsOpen} open={isOpen}>
        <DialogContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Instructions</DialogTitle>
            </DialogHeader>
            <Textarea
              aria-label="Instructions"
              autoFocus
              className="min-h-32"
              maxLength={4000}
              onChange={handleDraftChange}
              placeholder="For example: answer short, think like a product manager."
              value={draft}
            />
            <DialogFooter>
              <Button onClick={handleClose} type="button" variant="outline">
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SectionCard>
  );
}

type FilesCardProps = {
  files: ClusterFile[];
  onChange: (files: ClusterFile[]) => void;
};

/** Files for the cluster. While there is no file storage only the name and size are saved. */
export function FilesCard({ files, onChange }: FilesCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handlePick = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []).map((file) => ({
        id: generateUUID(),
        name: file.name,
        size: file.size,
      }));
      event.target.value = "";
      if (picked.length > 0) {
        onChange([...files, ...picked]);
      }
    },
    [files, onChange]
  );

  const handleRemove = useCallback(
    (id: string) => {
      onChange(files.filter((file) => file.id !== id));
    },
    [files, onChange]
  );

  return (
    <SectionCard
      hint="Add files for context across chats. Preview: only the file names are saved for now."
      icon="folder"
      title="Files"
    >
      {files.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {files.map((file) => (
            <FileRow file={file} key={file.id} onRemove={handleRemove} />
          ))}
        </ul>
      ) : null}
      <input
        className="hidden"
        multiple
        onChange={handlePick}
        ref={inputRef}
        type="file"
      />
      <button
        className="w-fit font-medium text-brand text-sm"
        onClick={handleAddClick}
        type="button"
      >
        Add files
      </button>
    </SectionCard>
  );
}

function FileRow({
  file,
  onRemove,
}: {
  file: ClusterFile;
  onRemove: (id: string) => void;
}) {
  const handleRemove = useCallback(() => {
    onRemove(file.id);
  }, [file.id, onRemove]);

  return (
    <li className="flex items-center gap-2 text-sm">
      <Icon className="size-4 shrink-0" name="file" />
      <span className="min-w-0 flex-1 truncate">{file.name}</span>
      <span className="shrink-0 text-muted-foreground text-xs">
        {formatFileSize(file.size)}
      </span>
      <Button
        aria-label={`Remove ${file.name}`}
        onClick={handleRemove}
        size="icon-sm"
        variant="ghost"
      >
        <Icon className="size-4" name="close" />
      </Button>
    </li>
  );
}

type MemoryCardProps = {
  memory: string[];
  onChange: (memory: string[]) => void;
};

/** Short notes every chat in the cluster remembers: the cluster's own global memory. */
export function MemoryCard({ memory, onChange }: MemoryCardProps) {
  const [note, setNote] = useState("");

  const handleNoteChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setNote(event.target.value);
    },
    []
  );

  const handleAdd = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = note.trim();
      if (!text) {
        return;
      }
      if (hasMemoryNote(memory, text)) {
        toast.error("This note is already saved");
        return;
      }
      onChange([...memory, text]);
      setNote("");
    },
    [memory, note, onChange]
  );

  const handleEdit = useCallback(
    (index: number, text: string) => {
      if (hasMemoryNote(memory.filter((_, position) => position !== index), text)) {
        toast.error("This note is already saved");
        return;
      }
      onChange(memory.map((old, position) => (position === index ? text : old)));
    },
    [memory, onChange]
  );

  const handleRemove = useCallback(
    (index: number) => {
      onChange(memory.filter((_, position) => position !== index));
    },
    [memory, onChange]
  );

  return (
    <SectionCard
      hint="Facts every chat in this cluster should remember."
      icon="database"
      title="Memory"
    >
      {memory.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {memory.map((text, index) => (
            <MemoryRow
              index={index}
              key={`${index}-${text}`}
              onEdit={handleEdit}
              onRemove={handleRemove}
              text={text}
            />
          ))}
        </ul>
      ) : null}
      <form className="flex gap-2" onSubmit={handleAdd}>
        <Input
          aria-label="New memory note"
          className="h-10"
          maxLength={300}
          onChange={handleNoteChange}
          placeholder="Add something to remember"
          value={note}
        />
        <Button className="h-10" disabled={!note.trim()} type="submit">
          Add
        </Button>
      </form>
    </SectionCard>
  );
}

/** True when a note with the same text (ignoring capital letters) is already in the list. */
function hasMemoryNote(memory: string[], text: string): boolean {
  const wanted = text.trim().toLowerCase();
  return memory.some((note) => note.trim().toLowerCase() === wanted);
}

type MemoryRowProps = {
  text: string;
  index: number;
  onEdit: (index: number, text: string) => void;
  onRemove: (index: number) => void;
};

function MemoryRow({ text, index, onEdit, onRemove }: MemoryRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(text);

  const handleRemove = useCallback(() => {
    onRemove(index);
  }, [index, onRemove]);

  const handleStartEdit = useCallback(() => {
    setDraft(text);
    setIsEditing(true);
  }, [text]);

  const handleDraftChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    []
  );

  const handleSave = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const next = draft.trim();
      if (next && next !== text) {
        onEdit(index, next);
      }
      setIsEditing(false);
    },
    [draft, index, onEdit, text]
  );

  if (isEditing) {
    return (
      <li>
        <form className="flex gap-2" onSubmit={handleSave}>
          <Input
            aria-label="Edit note"
            autoFocus
            className="h-9"
            maxLength={300}
            onChange={handleDraftChange}
            value={draft}
          />
          <Button className="h-9" type="submit">
            Save
          </Button>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-1 text-sm">
      <span className="min-w-0 flex-1 py-1">{text}</span>
      <Button
        aria-label="Edit note"
        onClick={handleStartEdit}
        size="icon-sm"
        variant="ghost"
      >
        <Icon className="size-4" name="pencil" />
      </Button>
      <Button
        aria-label="Remove note"
        onClick={handleRemove}
        size="icon-sm"
        variant="ghost"
      >
        <Icon className="size-4" name="close" />
      </Button>
    </li>
  );
}
