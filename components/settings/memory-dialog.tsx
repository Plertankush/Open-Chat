"use client";

import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MAX_MEMORY_LENGTH } from "@/lib/memory";

type MemoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "Add memory" or "Edit memory". */
  title: string;
  /** Words the box starts with each time the dialog opens. */
  initialText?: string;
  onSubmit: (text: string) => void;
};

/** Dialog with one text box, used to add a memory and to change one. */
export function MemoryDialog({ open, onOpenChange, title, initialText = "", onSubmit }: MemoryDialogProps) {
  const [text, setText] = useState(initialText);

  useEffect(() => {
    if (open) {
      setText(initialText);
    }
  }, [initialText, open]);

  const handleChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value), []);
  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (text.trim()) {
        onSubmit(text);
        onOpenChange(false);
      }
    },
    [onOpenChange, onSubmit, text]
  );

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <Textarea
            aria-label="Memory"
            autoFocus
            className="min-h-28"
            maxLength={MAX_MEMORY_LENGTH}
            onChange={handleChange}
            placeholder="For example: I build apps for small shops in India."
            value={text}
          />
          <p className="text-muted-foreground text-xs">
            {text.length} / {MAX_MEMORY_LENGTH}
          </p>
          <DialogFooter>
            <Button onClick={handleClose} type="button" variant="outline">
              Cancel
            </Button>
            <Button disabled={!text.trim()} type="submit">
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
