"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  text: string;
  /** What the button is called for screen readers, for example "Copy code". */
  label?: string;
};

/** Small icon button that copies text and says so. */
export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy");
    }
  }, [text]);

  return (
    <Button aria-label={label} onClick={handleCopy} size="icon-sm" type="button" variant="ghost">
      <Icon name="copy" size={16} />
    </Button>
  );
}
