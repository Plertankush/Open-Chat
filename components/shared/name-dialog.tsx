"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type NameDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Dialog heading, for example "New cluster". */
  title: string;
  /** Accessible name of the text box. */
  label: string;
  submitLabel: string;
  /** Text the box starts with each time the dialog opens. */
  initialName?: string;
  onSubmit: (name: string) => void;
};

/** Small dialog with one name box: used to create and to rename things. */
export function NameDialog({
  open,
  onOpenChange,
  title,
  label,
  submitLabel,
  initialName = "",
  onSubmit,
}: NameDialogProps) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) {
      setName(initialName);
    }
  }, [initialName, open]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
    []
  );
  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = name.trim();
      if (trimmed) {
        onSubmit(trimmed);
        onOpenChange(false);
      }
    },
    [name, onOpenChange, onSubmit]
  );

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <Input
            aria-label={label}
            autoFocus
            maxLength={80}
            onChange={handleChange}
            value={name}
          />
          <DialogFooter>
            <Button onClick={handleClose} type="button" variant="outline">
              Cancel
            </Button>
            <Button disabled={!name.trim()} type="submit">
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
