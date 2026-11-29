import type { ChatMessage } from "@/lib/types";

const ROLE_LABELS: Record<string, string> = {
  assistant: "Planwise",
  user: "You",
};

/** Plain text of a message: its text parts joined together. */
function messageText(message: ChatMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .filter(Boolean)
    .join("\n\n");
}

/** A readable Markdown copy of a conversation: the title, then each message under its sender. */
export function chatToMarkdown(title: string, messages: ChatMessage[]): string {
  const body = messages
    .map((message) => ({ label: ROLE_LABELS[message.role] ?? message.role, text: messageText(message) }))
    .filter((entry) => entry.text)
    .map((entry) => `**${entry.label}**\n\n${entry.text}`)
    .join("\n\n---\n\n");

  return `# ${title}\n\n${body}\n`;
}

const MAX_TITLE_LENGTH = 60;

/** A title for a saved reply: its first line without Markdown marks, shortened. */
export function deriveArtifactTitle(text: string): string {
  const firstLine = text
    .split("\n")
    .map((line) => line.replace(/^[#>*\-\s_]+/, "").replace(/[*_`]/g, "").trim())
    .find(Boolean);

  if (!firstLine) {
    return "Saved reply";
  }

  return firstLine.length > MAX_TITLE_LENGTH
    ? `${firstLine.slice(0, MAX_TITLE_LENGTH - 1)}…`
    : firstLine;
}
