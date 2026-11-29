import { fieldsOf } from "./introspect";
import { MAX_BLOCK_CHARS, MAX_BLOCKS_PER_REPLY } from "./parse";
import { BLOCK_SCHEMAS, BLOCK_TYPES } from "./schema";

/**
 * The part of the model's instructions that teaches it the chat blocks. It is generated from the schemas in `schema.ts`,
 * so a block added or changed there is taught here with no second place to edit.
 */

/** Fields every block may carry; listed once instead of on every line. `title` stays on a line when that block requires it. */
const isCommonField = (field: { name: string; optional: boolean }) =>
  field.name === "type" || field.name === "id" || field.name === "caption" || (field.name === "title" && field.optional);

const RULES = [
  "You can place blocks inside a reply. A block is a fenced code block whose language is `planwise:<type>` and whose content is one JSON object.",
  "Write blocks in the middle of normal Markdown, and only when a block shows the information better than plain text. Most replies need none.",
  "Rules:",
  `- Valid JSON only: double quotes, no comments, no trailing commas. A block is at most ${MAX_BLOCK_CHARS.toLocaleString("en-US")} characters and a reply holds at most ${MAX_BLOCKS_PER_REPLY} blocks.`,
  "- Do not write the `type` field inside the JSON; the language of the fence sets it.",
  "- Every block may also carry `id`, `title` and `caption` (all text, all optional). Give an `id` to a block the person can answer.",
  "- Text fields hold inline Markdown only (bold, italic, code, links). No HTML. Links must start with https://, http:// or mailto:.",
  "- Never type totals, weights, ratios or other calculated numbers yourself when a block computes them; send the inputs.",
  "- Field notation: `name?` is optional, `[x]` is a list of x, `a | b` is one of the listed values.",
].join("\n");

const EXAMPLE = ["Example:", "", "```planwise:callout", '{"tone": "info", "body": "Pick the database **before** the API design."}', "```"].join("\n");

/** One line for a block: its name and the fields it takes (without the common ones). */
function describeBlock(type: string): string {
  const schema = BLOCK_SCHEMAS.get(type);
  const fields = schema ? fieldsOf(schema).filter((field) => !isCommonField(field)) : [];
  const list = fields.map((field) => `${field.name}${field.optional ? "?" : ""}: ${field.type}`).join("; ");
  return `- \`${type}\`${list ? ` — ${list}` : ""}`;
}

/** The full text: the rules, one example, and every block with its fields. */
export function buildBlocksPrompt(): string {
  return [RULES, EXAMPLE, "Blocks:", ...BLOCK_TYPES.map(describeBlock)].join("\n\n").replace(/\n\n- `/g, "\n- `");
}
