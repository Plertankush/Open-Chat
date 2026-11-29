"use client";

import { type FormEvent, useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type NameDialogProps = {
  open: boolean;
  title: string;
  placeholder: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (name: string) => void;
};

/** Small dialog that asks for one name (a new folder or a new file). */
export function NameDialog({
  open,
  title,
  placeholder,
  onOpenChange,
  onSubmit,
}: NameDialogProps) {
  const [name, setName] = useState("");

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setName("");
      }
      onOpenChange(next);
    },
    [onOpenChange]
  );

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      const trimmed = name.trim();
      if (!trimmed) {
        return;
      }
      onSubmit(trimmed);
      handleOpenChange(false);
    },
    [handleOpenChange, name, onSubmit]
  );

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setName(event.target.value);
    },
    []
  );

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            autoFocus
            onChange={handleChange}
            placeholder={placeholder}
            value={name}
          />
          <Button disabled={!name.trim()} type="submit">
            Create
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
