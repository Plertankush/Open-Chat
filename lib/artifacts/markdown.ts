import { parseBlock } from "../chat-blocks/parse";
import { blockToMarkdown } from "../chat-blocks/to-markdown";
import { type MdNode, parseMarkdown, plainText } from "./markdown-ast";

const BLOCK_FENCE = /^(\s{0,3})(`{3,})\s*planwise:([a-z0-9-]+)\s*$/;
const FENCE_CLOSE = /^\s{0,3}`{3,}\s*$/;

/**
 * Replaces every `planwise:` block in a document with plain Markdown, so exports (which cannot draw blocks)
 * still carry the content. A block that does not parse is kept as a JSON code block, never dropped.
 */
export function flattenBlocks(markdown: string): string {
  const out: string[] = [];
  const lines = markdown.split("\n");
  let index = 0;
  while (index < lines.length) {
    const open = BLOCK_FENCE.exec(lines[index]);
    if (!open) {
      out.push(lines[index]);
      index += 1;
      continue;
    }
    const body: string[] = [];
    index += 1;
    while (index < lines.length && !FENCE_CLOSE.test(lines[index])) {
      body.push(lines[index]);
      index += 1;
    }
    index += 1;
    const raw = body.join("\n");
    const parsed = parseBlock(open[3], raw);
    out.push(parsed.status === "ok" ? blockToMarkdown(parsed.block) : `\`\`\`json\n${raw}\n\`\`\``);
  }
  return out.join("\n");
}

function nodeToText(node: MdNode): string {
  switch (node.type) {
    case "heading":
      return `${plainText(node.text).toUpperCase()}`;
    case "paragraph":
    case "quote":
      return plainText(node.text);
    case "list":
      return node.items.map((item, position) => `${"  ".repeat(item.depth)}${node.ordered ? `${position + 1}.` : "-"} ${item.checked === undefined ? "" : item.checked ? "[x] " : "[ ] "}${plainText(item.text)}`).join("\n");
    case "code":
      return node.text;
    case "table":
      return [node.header, ...node.rows].map((row) => row.map(plainText).join("\t")).join("\n");
    case "rule":
      return "----------";
  }
}

/** The document as plain text: Markdown marks removed, blocks written out. */
export function toPlainText(markdown: string): string {
  return parseMarkdown(flattenBlocks(markdown)).map(nodeToText).join("\n\n");
}

/** Drops a first line `# Title` when it repeats the artifact title, because exports print the title on the cover. */
export function stripLeadingTitle(markdown: string, title: string): string {
  const lines = markdown.split("\n");
  const first = lines.findIndex((line) => line.trim() !== "");
  if (first === -1) {
    return markdown;
  }
  const match = /^#\s+(.*?)\s*#*\s*$/.exec(lines[first]);
  if (!match || plainText(match[1]).trim().toLowerCase() !== title.trim().toLowerCase()) {
    return markdown;
  }
  return lines.slice(first + 1).join("\n").replace(/^\s*\n/, "");
}
