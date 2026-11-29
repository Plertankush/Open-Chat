import { formatStarter } from "./starters";
import { type ArtifactTypeDef, getType } from "./types";

/**
 * Templates: every document type has sections in a fixed order. The model writes the outline first and then
 * each section, so a long document never stops half way. A section it could not fill says so, and can be regenerated.
 */

export const EMPTY_MARKER = "_Empty: regenerate this section._";

export type Section = {
  heading: string;
  body: string;
  /** Character range of the section, from its heading line to the end of its body. */
  start: number;
  end: number;
};

const SECTION_HEADING = /^##\s+(.*?)\s*#*\s*$/;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

/** The `##` sections of a document, in order. Headings inside code fences do not count. */
export function parseSections(markdown: string): Section[] {
  const sections: Section[] = [];
  let offset = 0;
  let fence: string | null = null;
  let open: { heading: string; start: number; bodyStart: number } | null = null;

  const close = (end: number) => {
    if (open) {
      sections.push({ body: markdown.slice(open.bodyStart, end).trim(), end, heading: open.heading, start: open.start });
      open = null;
    }
  };

  for (const line of markdown.split("\n")) {
    const lineEnd = offset + line.length + 1;
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch && (fence === null || (fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length))) {
      fence = fence === null ? fenceMatch[1] : null;
    }
    const heading = fence === null ? SECTION_HEADING.exec(line) : null;
    if (heading) {
      close(offset);
      open = { bodyStart: lineEnd, heading: heading[1], start: offset };
    } else if (fence === null && /^#\s+/.test(line)) {
      close(offset);
    }
    offset = lineEnd;
  }
  close(markdown.length);
  return sections;
}

const normalise = (heading: string) => heading.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim();

/** True when two headings name the same section, for example "Requirements" and "Requirements (P0/P1/P2)". */
export function sameHeading(a: string, b: string): boolean {
  const [x, y] = [normalise(a), normalise(b)];
  return x === y || (x !== "" && y !== "" && (x.startsWith(`${y} `) || y.startsWith(`${x} `)));
}

export const isEmptyBody = (body: string) => body.trim() === "" || body.trim() === EMPTY_MARKER;

export type Completeness = { total: number; filled: number; missing: string[]; empty: string[] };

/** How much of the template is written: sections never started, sections left empty, sections filled. */
export function completeness(markdown: string, typeId: string): Completeness {
  const wanted = getType(typeId)?.sections ?? [];
  const found = parseSections(markdown);
  const result: Completeness = { empty: [], filled: 0, missing: [], total: wanted.length };
  for (const heading of wanted) {
    const section = found.find((candidate) => sameHeading(candidate.heading, heading));
    if (!section) {
      result.missing.push(heading);
    } else if (isEmptyBody(section.body)) {
      result.empty.push(heading);
    } else {
      result.filled += 1;
    }
  }
  return result;
}

/** The empty outline of a document: its title and every section with the empty marker. */
export function buildOutline(typeId: string, title: string): string {
  const sections = getType(typeId)?.sections ?? [];
  return [`# ${title}`, "", ...sections.flatMap((heading) => [`## ${heading}`, "", EMPTY_MARKER, ""])].join("\n");
}

const markdownDeck = (title: string) => formatStarter("md-slides", title) ?? "";

const csvCell = (text: string) => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

function starterForFormat(type: ArtifactTypeDef, title: string): string {
  const starter = formatStarter(type.id, title);
  if (starter !== undefined) {
    return starter;
  }
  switch (type.family) {
    case "sheet":
      return "A,B,C\n";
    case "slides":
      return markdownDeck(title);
    case "package":
      return JSON.stringify({ "README.md": `# ${title}\n` }, null, 2);
    default:
      return "";
  }
}

function starterForDocument(type: ArtifactTypeDef, title: string): string {
  switch (type.family) {
    case "sheet":
      return `${type.sections.map(csvCell).join(",")}\n`;
    case "slides":
      return `# ${title}\n\n${type.sections.map((heading) => `---\n\n## ${heading}\n\n`).join("")}`;
    case "package":
      return JSON.stringify({ "README.md": buildOutline(type.id, title) }, null, 2);
    case "diagram":
      return type.id === "er-diagram" ? "erDiagram\n" : "flowchart LR\n  A[Actor] --> B[Process]\n";
    case "image":
      return formatStarter("svg", title) ?? "";
    case "code":
      return formatStarter(type.storedAs ?? "", title) ?? buildOutline(type.id, title);
    default:
      return buildOutline(type.id, title);
  }
}

/** What a new artifact of this type starts with: an outline, a header row, or a small valid stub. */
export function starterContent(typeId: string, title: string): string {
  const type = getType(typeId);
  if (!type) {
    return "";
  }
  return type.kind === "document" ? starterForDocument(type, title) : starterForFormat(type, title);
}
