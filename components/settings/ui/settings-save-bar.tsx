"use client";

import { Button } from "@/components/ui/button";

type SettingsSaveBarProps = {
  /** True when there are changes. Cancel works from then on. */
  isDirty: boolean;
  /** False when the changes cannot be saved yet (for example a field is empty). Defaults to `isDirty`. */
  canSave?: boolean;
  onSave: () => void;
  onCancel: () => void;
  saveLabel?: string;
};

/** Cancel and Save buttons at the bottom of a form page. */
export function SettingsSaveBar({
  isDirty,
  canSave = isDirty,
  onSave,
  onCancel,
  saveLabel = "Save changes",
}: SettingsSaveBarProps) {
  return (
    <div className="flex gap-3">
      <Button className="h-11 flex-1" disabled={!isDirty} onClick={onCancel} variant="outline">
        Cancel
      </Button>
      <Button className="h-11 flex-1" disabled={!isDirty || !canSave} onClick={onSave}>
        {saveLabel}
      </Button>
    </div>
  );
}
