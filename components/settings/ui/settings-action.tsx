"use client";

import { Button } from "@/components/ui/button";
import { SettingsControlRow } from "./settings-control-row";

type SettingsActionProps = {
  title: string;
  description?: string;
  /** Label of the button. */
  label: string;
  onClick?: () => void;
  destructive?: boolean;
  disabled?: boolean;
};

/** A row with a button on the right, for something the person does (export, clear, restore). */
export function SettingsAction({
  title,
  description,
  label,
  onClick,
  destructive,
  disabled,
}: SettingsActionProps) {
  return (
    <SettingsControlRow description={description} title={title}>
      <Button
        className={destructive ? "text-destructive" : undefined}
        disabled={disabled}
        onClick={onClick}
        size="sm"
        variant="outline"
      >
        {label}
      </Button>
    </SettingsControlRow>
  );
}
