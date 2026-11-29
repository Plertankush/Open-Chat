/** Quote-a-reply: the Quote button fires this event, the composer listens for it. */
export const QUOTE_EVENT = "planwise:quote";

/** Turn selected text into a markdown block quote, ready for the composer. */
export function toBlockQuote(text: string): string {
  return text
    .trim()
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

export function requestQuote(text: string): void {
  window.dispatchEvent(new CustomEvent<string>(QUOTE_EVENT, { detail: text }));
}
