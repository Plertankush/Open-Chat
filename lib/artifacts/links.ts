import { parseSections } from "./templates";

/**
 * Linked artifacts. Requirements, stories, tasks and tests carry IDs (REQ-12, US-7, TASK-31, TC-4).
 * When the text of an ID changes in the document it came from, everything that points to it is marked
 * "May be out of date", so a document never silently disagrees with its source.
 */

export const ID_PREFIXES = ["REQ", "US", "TASK", "TC", "NFR"] as const;

const ID_PATTERN = new RegExp(`\\b(?:${ID_PREFIXES.join("|")})-\\d{1,5}\\b`, "g");

/** Every ID mentioned in a text, once each. */
export function findIds(text: string): string[] {
  return [...new Set(text.match(ID_PATTERN) ?? [])];
}

/**
 * The text that defines each ID: the line that starts with it (a table row or list item). A line that only
 * mentions an ID, for example "TASK-1 implements REQ-2", defines TASK-1 and nothing else.
 */
export function definitions(markdown: string): Map<string, string> {
  const result = new Map<string, string>();
  for (const line of markdown.split("\n")) {
    const [first] = findIds(line);
    if (first && !result.has(first)) {
      result.set(first, line.replace(/\s+/g, " ").trim());
    }
  }
  return result;
}

/** IDs whose defining line changed, or that were removed, between two versions of the same document. */
export function changedIds(before: string, after: string): string[] {
  const old = definitions(before);
  const next = definitions(after);
  return [...old].filter(([id, text]) => next.get(id) !== text).map(([id]) => id);
}

export type StaleMark = { id: string; reason: "changed" | "removed" };

/**
 * IDs this document points to (it mentions them but is not where they are defined) that changed in the source.
 * `source` is the document the IDs come from, as it was when this one was written and as it is now.
 */
export function staleReferences(dependent: string, source: { before: string; after: string }): StaleMark[] {
  const used = new Set(findIds(dependent));
  const now = definitions(source.after);
  return changedIds(source.before, source.after)
    .filter((id) => used.has(id))
    .map((id): StaleMark => ({ id, reason: now.has(id) ? "changed" : "removed" }));
}

/** IDs a document mentions that are not defined in any of the given sources, for example a task for REQ-99 that does not exist. */
export function danglingReferences(dependent: string, sources: readonly string[]): string[] {
  const known = new Set(sources.flatMap((source) => [...definitions(source).keys()]));
  const own = new Set(definitions(dependent).keys());
  return findIds(dependent).filter((id) => !known.has(id) && !own.has(id));
}

/** The next free number for a prefix, so a new requirement never reuses an ID. */
export function nextId(prefix: (typeof ID_PREFIXES)[number], texts: readonly string[]): string {
  const numbers = texts.flatMap((text) => findIds(text)).filter((id) => id.startsWith(`${prefix}-`)).map((id) => Number(id.slice(prefix.length + 1)));
  return `${prefix}-${Math.max(0, ...numbers) + 1}`;
}

/** Sections that mention a given ID, for "where is this used". */
export function sectionsMentioning(markdown: string, id: string): string[] {
  return parseSections(markdown).filter((section) => findIds(section.body).includes(id)).map((section) => section.heading);
}
