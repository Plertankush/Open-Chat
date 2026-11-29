const MAX_TITLE_LENGTH = 48;

/** Short chat title taken from the first words of the user's message. */
export function deriveChatTitle(text: string): string {
  const singleLine = text.replace(/\s+/g, " ").trim();

  if (!singleLine) {
    return "New chat";
  }

  return singleLine.length > MAX_TITLE_LENGTH
    ? `${singleLine.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`
    : singleLine;
}
