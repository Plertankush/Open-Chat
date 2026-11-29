"use client";

import { type ChangeEvent, useCallback, useState } from "react";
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
import { Input } from "@/components/ui/input";

type SettingsConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** What will happen, in plain words, including what is kept. */
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** When set, the person must type this word before the button works. For the most serious actions. */
  requiredText?: string;
};

/** Asks "are you sure?" before something that cannot be undone. */
export function SettingsConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  requiredText,
}: SettingsConfirmDialogProps) {
  const [typed, setTyped] = useState("");

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setTyped("");
      onOpenChange(next);
    },
    [onOpenChange]
  );

  const handleTyped = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setTyped(event.target.value);
  }, []);

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {requiredText ? (
          <Input
            aria-label={`Type ${requiredText} to confirm`}
            autoComplete="off"
            onChange={handleTyped}
            placeholder={`Type ${requiredText}`}
            value={typed}
          />
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={requiredText !== undefined && typed !== requiredText} onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
