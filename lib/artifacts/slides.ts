import { flattenBlocks } from "./markdown";
import { type ListItem, type MdNode, parseMarkdown, plainText } from "./markdown-ast";

/**
 * Slides are stored as Markdown: slides are separated by a line with `---`, the first heading is the slide title,
 * and a `Notes:` line starts the speaker notes. The same text works in Marp and Slidev, and it exports to
 * PowerPoint, PDF and an HTML slideshow.
 */

export type Slide = {
  title: string;
  /** Everything on the slide except the title and the notes. */
  nodes: MdNode[];
  notes: string;
};

const SEPARATOR = /^\s{0,3}-{3,}\s*$/;
const NOTES = /^\s*notes?:\s*(.*)$/i;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

/** Splits a deck into slide texts. A `---` inside a code fence is not a separator. */
export function splitDeck(markdown: string): string[] {
  const slides: string[][] = [[]];
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const match = FENCE.exec(line);
    if (match && (fence === null || (match[1][0] === fence[0] && match[1].length >= fence.length))) {
      fence = fence === null ? match[1] : null;
    }
    if (fence === null && SEPARATOR.test(line)) {
      slides.push([]);
    } else {
      slides[slides.length - 1].push(line);
    }
  }
  return slides.map((lines) => lines.join("\n").trim()).filter((text) => text !== "");
}

/** Reads a deck into slides. The title is the first heading; text after `Notes:` becomes the notes. */
export function parseDeck(markdown: string): Slide[] {
  return splitDeck(flattenBlocks(markdown)).map((text) => {
    const [body, ...noteParts] = text.split(/^\s*notes?:/im);
    const nodes = parseMarkdown(body);
    const headingIndex = nodes.findIndex((node) => node.type === "heading");
    const heading = headingIndex === -1 ? undefined : nodes[headingIndex];
    const rest = nodes.filter((_, index) => index !== headingIndex);
    const noteText = noteParts.join("\n").replace(NOTES, "$1").trim();
    return { nodes: rest, notes: noteText, title: heading?.type === "heading" ? plainText(heading.text) : "" };
  });
}

/** The text of a list item, for outputs that cannot nest lists. */
export const itemText = (item: ListItem) => `${"  ".repeat(item.depth)}${plainText(item.text)}`;
