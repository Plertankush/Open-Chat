/** Placeholders such as `[Customer name]` are tracked, so one value can be filled in everywhere at once. */

const PLACEHOLDER = /\[([A-Z][^\][\n]{1,60})\]/g;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

export type Blank = { name: string; count: number };

/** Text with code fences and inline code removed: a placeholder inside code is code, not a blank. */
function withoutCode(markdown: string): string {
  let fence: string | null = null;
  return markdown
    .split("\n")
    .map((line) => {
      const match = FENCE.exec(line);
      if (match && (fence === null || (match[1][0] === fence[0] && match[1].length >= fence.length))) {
        fence = fence === null ? match[1] : null;
        return "";
      }
      return fence === null ? line.replace(/`[^`\n]*`/g, "") : "";
    })
    .join("\n");
}

/** A link written as `[Text](url)` is not a placeholder. */
const isLinkText = (text: string, end: number) => text[end] === "(";

/** Every distinct placeholder in the document with the number of places it appears. */
export function findBlanks(markdown: string): Blank[] {
  const text = withoutCode(markdown);
  const counts = new Map<string, number>();
  for (const match of text.matchAll(PLACEHOLDER)) {
    if (!isLinkText(text, (match.index ?? 0) + match[0].length)) {
      counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
    }
  }
  return [...counts].map(([name, count]) => ({ count, name }));
}

/** Fills one placeholder everywhere it appears outside code. An empty value changes nothing. */
export function fillBlank(markdown: string, name: string, value: string): string {
  if (value.trim() === "") {
    return markdown;
  }
  const token = `[${name}]`;
  let fence: string | null = null;
  return markdown
    .split("\n")
    .map((line) => {
      const match = FENCE.exec(line);
      if (match && (fence === null || (match[1][0] === fence[0] && match[1].length >= fence.length))) {
        fence = fence === null ? match[1] : null;
        return line;
      }
      if (fence !== null) {
        return line;
      }
      return line
        .split(/(`[^`\n]*`)/)
        .map((part) => (part.startsWith("`") ? part : part.split(token).join(value.trim())))
        .join("");
    })
    .join("\n");
}
