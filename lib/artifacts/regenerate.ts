import { isEmptyBody, parseSections, sameHeading } from "./templates";

/**
 * Regeneration: the whole artifact, one section, or a selection. The model's answer is merged here, so
 * locked sections and the person's own edits outside the scope are kept exactly as they were.
 */

export type RegenerationScope = { kind: "all" } | { kind: "section"; heading: string } | { kind: "selection"; start: number; end: number };

export type RegenerationRequest = {
  scope: RegenerationScope;
  /** Optional instruction: "shorter", "for investors", "add a rollback plan". */
  instruction?: string;
};

/** One-tap instructions for length and tone. They go through the same version and undo path as any other. */
export const REGENERATION_PRESETS = {
  formal: "Make the tone more formal. Keep every fact.",
  longer: "Write it in more detail. Keep every fact.",
  plainer: "Use plainer words and shorter sentences. Keep every fact.",
  shorter: "Make it shorter. Keep every fact.",
} as const;

export const AUDIENCES = {
  developer: "Rewrite for a developer who will build it: precise, with IDs and acceptance checks.",
  investor: "Rewrite for an investor: lead with the problem, market and traction.",
  "non-technical": "Rewrite for a non-technical reader: no jargon, define any term you must use.",
  "one-page": "Rewrite as one page: only what a busy reader must know.",
} as const;

/** The text the model sees for the part being regenerated. */
export function scopeText(markdown: string, scope: RegenerationScope): string {
  switch (scope.kind) {
    case "all":
      return markdown;
    case "selection":
      return markdown.slice(scope.start, scope.end);
    case "section": {
      const section = parseSections(markdown).find((candidate) => sameHeading(candidate.heading, scope.heading));
      return section ? markdown.slice(section.start, section.end) : "";
    }
  }
}

/** Puts the new text in place of a selection. A range outside the document is refused. */
export function replaceSelection(markdown: string, start: number, end: number, text: string): string | null {
  if (start < 0 || end < start || end > markdown.length) {
    return null;
  }
  return markdown.slice(0, start) + text + markdown.slice(end);
}

/** Replaces one section (heading and body) with new text. Returns null when the section does not exist. */
export function replaceSection(markdown: string, heading: string, text: string): string | null {
  const section = parseSections(markdown).find((candidate) => sameHeading(candidate.heading, heading));
  if (!section) {
    return null;
  }
  const replacement = text.endsWith("\n") ? text : `${text}\n`;
  return markdown.slice(0, section.start) + replacement + markdown.slice(section.end);
}

/**
 * Keeps locked sections as they were. For every locked heading, the old body replaces whatever the model wrote;
 * a locked section the model dropped is put back at the end.
 */
export function keepLocked(before: string, after: string, locked: readonly string[]): string {
  let merged = after;
  const old = parseSections(before);
  for (const heading of locked) {
    const previous = old.find((section) => sameHeading(section.heading, heading));
    if (!previous || isEmptyBody(previous.body)) {
      continue;
    }
    const kept = before.slice(previous.start, previous.end).trimEnd();
    merged = replaceSection(merged, heading, kept) ?? `${merged.trimEnd()}\n\n${kept}\n`;
  }
  return merged;
}

/** Notes the person left on sections, by heading. They are sent with every regeneration and never exported. */
export type SectionNotes = Record<string, string>;

/** The instruction sent to the model for a regeneration. */
export function buildRegenerationPrompt(request: RegenerationRequest, markdown: string, options: { locked?: readonly string[]; notes?: SectionNotes; facts?: string } = {}): string {
  const target = request.scope.kind === "all" ? "the whole artifact" : request.scope.kind === "section" ? `the section "${request.scope.heading}"` : "the selected text";
  const lines = [
    `Regenerate ${target}.`,
    request.instruction ? `Instruction: ${request.instruction}` : "Improve it, keep the facts.",
    "Keep everything outside this scope exactly as written. Use the same headings.",
  ];
  if (options.locked?.length) {
    lines.push(`Do not change these locked sections: ${options.locked.join(", ")}.`);
  }
  const notes = Object.entries(options.notes ?? {});
  if (notes.length > 0) {
    lines.push("Notes from the person (follow them):", ...notes.map(([heading, note]) => `- ${heading}: ${note}`));
  }
  if (options.facts) {
    lines.push("Project facts (use these names and numbers):", options.facts);
  }
  lines.push("", "Current text of the part to regenerate:", scopeText(markdown, request.scope));
  return lines.join("\n");
}
