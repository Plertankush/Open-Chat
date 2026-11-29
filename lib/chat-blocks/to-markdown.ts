import type { Block } from "./schema";

type Plain = Record<string, unknown>;

const HIDDEN_KEYS = new Set(["type", "id", "title", "caption"]);

const isPlain = (value: unknown): value is Plain => typeof value === "object" && value !== null && !Array.isArray(value);
const isPrimitive = (value: unknown): value is string | number | boolean => ["string", "number", "boolean"].includes(typeof value);

const cell = (value: unknown) => String(value ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

/** `- key: value` lines for any data, nested with two spaces. Used for blocks that have no special Markdown shape. */
function describe(value: unknown, indent = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (isPrimitive(item)) {
        return [`${indent}- ${item}`];
      }
      const entries = isPlain(item) ? Object.entries(item) : [];
      const simple = entries.filter(([, entry]) => isPrimitive(entry)).map(([key, entry]) => `${key}: ${entry}`);
      const nested = entries.filter(([, entry]) => !isPrimitive(entry) && entry !== undefined);
      return [`${indent}- ${simple.join("; ")}`, ...nested.flatMap(([key, entry]) => [`${indent}  - ${key}:`, ...describe(entry, `${indent}    `)])];
    });
  }
  if (isPlain(value)) {
    return Object.entries(value).flatMap(([key, entry]) =>
      isPrimitive(entry) ? [`${indent}- ${key}: ${entry}`] : [`${indent}- ${key}:`, ...describe(entry, `${indent}  `)]
    );
  }
  return [];
}

function listLines(items: readonly unknown[], ordered: boolean, start = 1, indent = ""): string[] {
  return items.flatMap((item, index) => {
    const marker = ordered ? `${start + index}.` : "-";
    if (typeof item === "string") {
      return [`${indent}${marker} ${item}`];
    }
    if (isPlain(item) && typeof item.text === "string") {
      const children = Array.isArray(item.children) ? listLines(item.children, ordered, 1, `${indent}   `) : [];
      return [`${indent}${marker} ${item.text}`, ...children];
    }
    return [];
  });
}

function table(columns: readonly { key: string; label: string }[], rows: readonly Plain[]): string {
  return [
    `| ${columns.map((column) => cell(column.label)).join(" | ")} |`,
    `| ${columns.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${columns.map((column) => cell(row[column.key])).join(" | ")} |`),
  ].join("\n");
}

/** The Markdown forms that are worth having. Everything else falls back to `describe`. */
function special(block: Block): string | null {
  switch (block.type) {
    case "heading":
      return `${"#".repeat(block.level ?? 2)} ${block.text}`;
    case "paragraph":
    case "lead":
    case "subheading":
      return block.text;
    case "bullet-list":
      return listLines(block.items, false).join("\n");
    case "numbered-list":
      return listLines(block.items, true, block.start ?? 1).join("\n");
    case "quote":
      return `> ${block.text}${block.source ? `\n> — ${block.source.label}` : ""}`;
    case "divider":
      return "---";
    case "tldr":
      return `**In short:** ${block.text}`;
    case "key-value-list":
      return block.rows.map((row) => `- **${row.label}:** ${row.value}`).join("\n");
    case "definition-list":
      return block.items.map((item) => `- **${item.term}:** ${item.definition}`).join("\n");
    case "link-list":
      return block.links.map((link) => `- [${link.label}](${link.href})${link.note ? `: ${link.note}` : ""}`).join("\n");
    case "table":
      return table(block.columns, block.rows);
    case "code-block":
      return `\`\`\`${block.language ?? ""}\n${block.code}\n\`\`\``;
    case "terminal-block":
      return `\`\`\`sh\n${block.lines.filter((line) => line.kind === "command").map((line) => line.text).join("\n")}\n\`\`\``;
    case "mermaid-diagram":
      return `\`\`\`mermaid\n${block.source}\n\`\`\``;
    case "checklist":
      return block.items.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`).join("\n");
    case "callout":
    case "info-block":
    case "warning-block":
      return `> **${block.title ?? block.type}**\n> ${block.body}`;
    case "inline-code":
      return `\`${block.code}\``;
    default:
      return null;
  }
}

/** A plain Markdown form of a block, for copy, export and "start a new chat from this reply". */
export function blockToMarkdown(block: Block): string {
  const own = special(block);
  if (own !== null) {
    return block.title && !["callout", "info-block", "warning-block"].includes(block.type) ? `**${block.title}**\n\n${own}` : own;
  }

  const data = Object.fromEntries(Object.entries(block).filter(([key]) => !HIDDEN_KEYS.has(key)));
  const title = block.title ?? block.type.replace(/-/g, " ");
  return [`**${title}**`, "", ...describe(data), ...(block.caption ? ["", `_${block.caption}_`] : [])].join("\n");
}
