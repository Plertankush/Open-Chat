"use client";

import { Icon } from "@/components/icons/icon";

type EditingBarProps = {
  /** Called when the person gives up the edit. The message stays as it was. */
  onCancel: () => void;
};

/** Strip at the top of the composer while a sent message is being edited: a pencil, the label and a Cancel (X) button. */
export function EditingBar({ onCancel }: EditingBarProps) {
  return (
    <div className="mx-2 mt-2 flex items-center gap-2.5 rounded-2xl bg-muted px-4 py-2.5 text-sm font-medium text-foreground">
      <Icon className="size-5 shrink-0" name="pencil" strokeWidth={2} />
      <span className="flex-1 truncate">Editing message</span>
      <button
        aria-label="Cancel editing"
        className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-foreground/10"
        onClick={onCancel}
        type="button"
      >
        <Icon className="size-5" name="close" strokeWidth={2} />
      </button>
    </div>
  );
}
