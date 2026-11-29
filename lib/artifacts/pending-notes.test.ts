import { describe, expect, it } from "vitest";
import { recordArtifactEdit, takeArtifactNotes } from "./pending-notes";

describe("pending artifact notes", () => {
  it("gives one note per edited artifact and clears them once taken", () => {
    recordArtifactEdit("chat-1", "a", { after: "two", before: "one", title: "PRD" });
    recordArtifactEdit("chat-1", "b", { after: "y", before: "x", title: "Schema" });
    expect(takeArtifactNotes("chat-1")).toHaveLength(2);
    expect(takeArtifactNotes("chat-1")).toEqual([]);
  });

  it("joins several edits into one note about the whole change", () => {
    recordArtifactEdit("chat-2", "a", { after: "two", before: "one", title: "PRD" });
    recordArtifactEdit("chat-2", "a", { after: "one\nplus", before: "two", title: "PRD" });
    const notes = takeArtifactNotes("chat-2");
    expect(notes).toHaveLength(1);
    expect(notes[0]).toContain("PRD");
    expect(notes[0]).toContain("+1 line");
  });

  it("gives no note when the text is back to what it was", () => {
    recordArtifactEdit("chat-3", "a", { after: "same", before: "same", title: "PRD" });
    expect(takeArtifactNotes("chat-3")).toEqual([]);
  });

  it("keeps chats apart", () => {
    recordArtifactEdit("chat-4", "a", { after: "b", before: "a", title: "PRD" });
    expect(takeArtifactNotes("chat-5")).toEqual([]);
    expect(takeArtifactNotes("chat-4")).toHaveLength(1);
  });
});
