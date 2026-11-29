"use client";

import { type ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";

const AUTOSAVE_MS = 800;

type ArtifactEditorProps = {
  /** The saved text. When it changes from outside (a restore), the box shows it. */
  content: string;
  label: string;
  onSave: (content: string) => Promise<boolean>;
};

/** A plain text box that saves by itself shortly after you stop typing. */
export function ArtifactEditor({ content, label, onSave }: ArtifactEditorProps) {
  const [draft, setDraft] = useState(content);
  const [status, setStatus] = useState<"saved" | "saving" | "failed">("saved");
  const lastSent = useRef(content);

  // Show text that changed from outside (a restore). Text this box saved itself must not overwrite newer typing.
  useEffect(() => {
    if (content !== lastSent.current) {
      lastSent.current = content;
      setDraft(content);
    }
  }, [content]);

  useEffect(() => {
    if (draft === content) {
      return;
    }
    setStatus("saving");
    const timer = window.setTimeout(async () => {
      lastSent.current = draft;
      setStatus((await onSave(draft)) ? "saved" : "failed");
    }, AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [content, draft, onSave]);

  const handleChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => setDraft(event.target.value), []);

  return (
    <div className="flex flex-col gap-2">
      <Textarea aria-label={label} className="min-h-[60dvh] font-mono text-xs" onChange={handleChange} spellCheck={false} value={draft} />
      <p aria-live="polite" className="text-muted-foreground text-xs">
        {status === "saving" ? "Saving…" : status === "failed" ? "Could not save. Your text is still here; keep editing to try again." : "Saved"}
      </p>
    </div>
  );
}
