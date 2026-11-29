import { isSafeLink } from "../chat-blocks/safe-url";

/**
 * A small Markdown reader for artifact export. It understands what artifacts contain (headings, paragraphs,
 * lists, task lists, quotes, tables, code, rules) and gives one tree that the HTML and DOCX writers share.
 */

export type ListItem = { text: string; depth: number; checked?: boolean };

export type MdNode =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: ListItem[] }
  | { type: "code"; lang: string; text: string }
  | { type: "table"; header: string[]; rows: string[][] }
  | { type: "quote"; text: string }
  | { type: "rule" };

export type Run = { text: string; bold?: boolean; italic?: boolean; code?: boolean; href?: string };

const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([\w-]*)/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TABLE_RULE = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/;
const TASK = /^\[( |x|X)\]\s+(.*)$/;
const TOKEN = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*|_[^_\n]+_)/;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;
const INDENT_WIDTH = 2;

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

const isTableStart = (line: string, next: string | undefined) => line.includes("|") && next !== undefined && TABLE_RULE.test(next) && next.includes("-");

/** Reads Markdown into nodes. Unknown syntax stays as paragraph text; nothing is ever dropped. */
export function parseMarkdown(markdown: string): MdNode[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const nodes: MdNode[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      nodes.push({ text: paragraph.join(" "), type: "paragraph" });
      paragraph = [];
    }
  };

  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const fence = FENCE.exec(line);
    const heading = HEADING.exec(line);
    const item = LIST_ITEM.exec(line);

    if (fence) {
      flush();
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index].trim().startsWith(fence[1]) && lines[index].trim().replace(/[`~]/g, "") === "")) {
        body.push(lines[index]);
        index += 1;
      }
      nodes.push({ lang: fence[2], text: body.join("\n"), type: "code" });
      index += 1;
    } else if (line.trim() === "") {
      flush();
      index += 1;
    } else if (heading) {
      flush();
      nodes.push({ level: heading[1].length, text: heading[2], type: "heading" });
      index += 1;
    } else if (RULE.test(line)) {
      flush();
      nodes.push({ type: "rule" });
      index += 1;
    } else if (isTableStart(line, lines[index + 1])) {
      flush();
      const header = splitRow(line);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && lines[index].includes("|") && lines[index].trim() !== "") {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      nodes.push({ header, rows, type: "table" });
    } else if (line.trimStart().startsWith(">")) {
      flush();
      const body: string[] = [];
      while (index < lines.length && lines[index].trimStart().startsWith(">")) {
        body.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      nodes.push({ text: body.join(" "), type: "quote" });
    } else if (item) {
      flush();
      const ordered = /\d/.test(item[2]);
      const items: ListItem[] = [];
      while (index < lines.length) {
        const match = LIST_ITEM.exec(lines[index]);
        if (!match) {
          break;
        }
        const task = TASK.exec(match[3]);
        items.push({ checked: task ? task[1] !== " " : undefined, depth: Math.floor(match[1].replace(/\t/g, "  ").length / INDENT_WIDTH), text: task ? task[2] : match[3] });
        index += 1;
      }
      nodes.push({ items, ordered, type: "list" });
    } else {
      paragraph.push(line.trim());
      index += 1;
    }
  }
  flush();
  return nodes;
}

/** Splits one line of text into styled runs: bold, italic, code and links. */
export function inlineRuns(text: string): Run[] {
  return text
    .split(TOKEN)
    .filter((part) => part !== "")
    .map((part): Run => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return { bold: true, text: part.slice(2, -2) };
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return { code: true, text: part.slice(1, -1) };
      }
      const link = LINK.exec(part);
      if (link) {
        return isSafeLink(link[2]) ? { href: link[2], text: link[1] } : { text: link[1] };
      }
      if ((part.startsWith("*") && part.endsWith("*") && part.length > 2) || (part.startsWith("_") && part.endsWith("_") && part.length > 2)) {
        return { italic: true, text: part.slice(1, -1) };
      }
      return { text: part };
    });
}

/** Text with Markdown marks removed. */
export function plainText(text: string): string {
  return inlineRuns(text)
    .map((run) => run.text)
    .join("");
}
