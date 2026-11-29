import { type Block, blockSchema, isBlockType } from "./schema";

/** At most this many blocks are drawn in one reply; later ones stay as plain code. */
export const MAX_BLOCKS_PER_REPLY = 40;
/** A block whose JSON is longer than this is refused. */
export const MAX_BLOCK_CHARS = 100_000;
/** Blocks nested inside blocks stop at this depth. */
export const MAX_NESTING = 4;

/** A piece of a reply: ordinary Markdown, or one `planwise:<type>` block. */
export type Segment =
  | { kind: "markdown"; text: string }
  | { kind: "block"; key: string; blockType: string; raw: string; complete: boolean };

export type ParsedBlock = { status: "ok"; block: Block } | { status: "invalid"; message: string };

const BLOCK_OPEN = /^\s{0,3}(`{3,})\s*planwise:([a-z0-9-]+)\s*$/;
const CODE_OPEN = /^\s{0,3}(`{3,}|~{3,})/;
const FENCE_CLOSE = /^\s{0,3}(`{3,}|~{3,})\s*$/;

/**
 * Splits a reply into Markdown and blocks. A fence inside an ordinary code block is never read as a block,
 * and a block that has not been closed yet (still streaming) comes back with `complete: false`.
 */
export function splitSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let markdown: string[] = [];
  let codeFence: string | null = null;
  let current: { ticks: number; blockType: string; lines: string[] } | null = null;
  let blockCount = 0;

  const flushMarkdown = () => {
    if (markdown.length > 0) {
      segments.push({ kind: "markdown", text: markdown.join("\n") });
      markdown = [];
    }
  };

  for (const line of text.split("\n")) {
    if (current) {
      const close = FENCE_CLOSE.exec(line);
      if (close && close[1].length >= current.ticks && close[1].startsWith("`")) {
        segments.push({
          blockType: current.blockType,
          complete: true,
          key: `block-${blockCount}`,
          kind: "block",
          raw: current.lines.join("\n"),
        });
        current = null;
      } else {
        current.lines.push(line);
      }
      continue;
    }

    if (codeFence) {
      markdown.push(line);
      const close = FENCE_CLOSE.exec(line);
      if (close && close[1][0] === codeFence[0] && close[1].length >= codeFence.length) {
        codeFence = null;
      }
      continue;
    }

    const open = BLOCK_OPEN.exec(line);
    if (open && blockCount < MAX_BLOCKS_PER_REPLY) {
      flushMarkdown();
      blockCount += 1;
      current = { blockType: open[2], lines: [], ticks: open[1].length };
      continue;
    }

    const code = CODE_OPEN.exec(line);
    if (code) {
      codeFence = code[1];
    }
    markdown.push(line);
  }

  if (current) {
    segments.push({
      blockType: current.blockType,
      complete: false,
      key: `block-${blockCount}`,
      kind: "block",
      raw: current.lines.join("\n"),
    });
  }
  flushMarkdown();
  return segments;
}

/** Checks a plain object against the block schema. The type name wins over anything the data says. */
export function validateBlock(blockType: string, data: unknown): ParsedBlock {
  if (!isBlockType(blockType)) {
    return { message: `Unknown block type "${blockType}"`, status: "invalid" };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { message: "A block must be a JSON object", status: "invalid" };
  }

  const result = blockSchema.safeParse({ ...data, type: blockType });
  if (result.success) {
    return { block: result.data, status: "ok" };
  }

  const issue = result.error.issues[0];
  const where = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return { message: `${where}${issue.message}`, status: "invalid" };
}

/** Reads the JSON inside a block fence and checks it. */
export function parseBlock(blockType: string, raw: string): ParsedBlock {
  if (raw.length > MAX_BLOCK_CHARS) {
    return { message: "This block is too large to show", status: "invalid" };
  }
  try {
    return validateBlock(blockType, JSON.parse(raw));
  } catch {
    return { message: "The block is not valid JSON", status: "invalid" };
  }
}

/** Checks a child that sits inside another block (tabs, columns, group, ...). Children carry their own `type`. */
export function parseChild(value: unknown): ParsedBlock {
  const blockType = typeof value === "object" && value !== null && "type" in value ? String(value.type) : "";
  return validateBlock(blockType, value);
}
