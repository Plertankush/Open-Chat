import { artifactChangedNote } from "./version";

/**
 * Hand edits to an artifact that came from a chat, kept until the person's next message in that chat.
 * That message carries a short note, so the assistant starts from the edited text and not from its own earlier one.
 * Several edits to one artifact become one note, from the text before the first edit to the text now.
 */

type PendingEdit = { title: string; before: string; after: string };

const pending = new Map<string, Map<string, PendingEdit>>();

/** Remembers an edit. The text before the first edit is kept; the text after is always the newest. */
export function recordArtifactEdit(chatId: string, artifactId: string, edit: PendingEdit): void {
  const edits = pending.get(chatId) ?? new Map<string, PendingEdit>();
  const first = edits.get(artifactId);
  edits.set(artifactId, { after: edit.after, before: first?.before ?? edit.before, title: edit.title });
  pending.set(chatId, edits);
}

/** The notes for a chat, one per edited artifact. Taking them clears them. An edit that was undone by hand gives no note. */
export function takeArtifactNotes(chatId: string): string[] {
  const edits = pending.get(chatId);
  pending.delete(chatId);
  if (!edits) {
    return [];
  }
  return [...edits.values()].filter((edit) => edit.before !== edit.after).map((edit) => artifactChangedNote(edit.title, edit.before, edit.after));
}
