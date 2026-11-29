import { diffLines } from "../chat-blocks/line-diff";
import { parseSections } from "./templates";

/**
 * Version history. A version is never rewritten once its sitting is over; restoring adds a new version with
 * the old content, and nothing is deleted. Edits made in one sitting (until 30 seconds of quiet) are one user version.
 */

export const COALESCE_MS = 30_000;

export type VersionSource = "ai" | "user" | "restore";

export type ArtifactVersion = {
  artifactId: string;
  /** 1, 2, 3 ... never reused. */
  version: number;
  /** Text for every family; base64 only for raster images. */
  content: string;
  source: VersionSource;
  /** The instruction that produced an "ai" version. */
  prompt?: string;
  /** A name the person gave this version. */
  label?: string;
  createdAt: string;
  /** When the version was last written; a user version still being typed keeps moving this forward. */
  updatedAt: string;
};

export type NewVersion = { content: string; source: VersionSource; prompt?: string; label?: string };

export const latestVersion = (versions: readonly ArtifactVersion[]): ArtifactVersion | undefined => versions.reduce<ArtifactVersion | undefined>((best, item) => (best === undefined || item.version > best.version ? item : best), undefined);

export type AppendResult = {
  versions: ArtifactVersion[];
  /** The version the content now lives in. */
  current: ArtifactVersion;
  /** True when no new version was added: the text was unchanged, or it joined the current sitting. */
  merged: boolean;
};

/** Adds a version. Same text adds nothing; a user edit shortly after another user edit joins that one. */
export function appendVersion(artifactId: string, versions: readonly ArtifactVersion[], input: NewVersion, now: Date = new Date()): AppendResult {
  const last = latestVersion(versions);
  const stamp = now.toISOString();

  if (last && last.content === input.content && input.source !== "restore") {
    return { current: last, merged: true, versions: [...versions] };
  }
  const joinsSitting = last !== undefined && input.source === "user" && last.source === "user" && last.label === undefined && now.getTime() - new Date(last.updatedAt).getTime() <= COALESCE_MS;
  if (last && joinsSitting) {
    const current = { ...last, content: input.content, updatedAt: stamp };
    return { current, merged: true, versions: versions.map((item) => (item.version === last.version ? current : item)) };
  }
  const current: ArtifactVersion = { artifactId, content: input.content, createdAt: stamp, label: input.label, prompt: input.prompt, source: input.source, updatedAt: stamp, version: (last?.version ?? 0) + 1 };
  return { current, merged: false, versions: [...versions, current] };
}

/** Restoring creates a new version with the old content. Returns null when that version does not exist. */
export function restoreVersion(artifactId: string, versions: readonly ArtifactVersion[], version: number, now: Date = new Date()): AppendResult | null {
  const target = versions.find((item) => item.version === version);
  if (!target) {
    return null;
  }
  return appendVersion(artifactId, versions, { content: target.content, label: `Restored from v${version}`, source: "restore" }, now);
}

/** Gives a version a name, or removes the name when the text is empty. */
export function renameVersion(versions: readonly ArtifactVersion[], version: number, label: string): ArtifactVersion[] {
  const name = label.trim();
  return versions.map((item) => (item.version === version ? { ...item, label: name === "" ? undefined : name } : item));
}

export type ChangeSummary = { added: number; removed: number; text: string };

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** How much changed between two texts, as a short line. */
export function summariseChange(before: string, after: string): ChangeSummary {
  const lines = diffLines(before, after);
  const added = lines.filter((line) => line.kind === "added" && line.text.trim() !== "").length;
  const removed = lines.filter((line) => line.kind === "removed" && line.text.trim() !== "").length;
  return { added, removed, text: added === 0 && removed === 0 ? "No change" : `+${plural(added, "line")}, −${plural(removed, "line")}` };
}

/** Headings of sections whose body differs between two texts. */
export function changedSections(before: string, after: string): string[] {
  const old = new Map(parseSections(before).map((section) => [section.heading, section.body]));
  const next = new Map(parseSections(after).map((section) => [section.heading, section.body]));
  const headings = new Set([...old.keys(), ...next.keys()]);
  return [...headings].filter((heading) => old.get(heading) !== next.get(heading));
}

/** The short note the next message to the assistant carries after the person edited an artifact by hand. */
export function artifactChangedNote(title: string, before: string, after: string): string {
  const summary = summariseChange(before, after);
  const sections = changedSections(before, after);
  return `[Artifact changed by the person] "${title}": ${summary.text}.${sections.length > 0 ? ` Sections changed: ${sections.join(", ")}.` : ""} Start from their text, not your earlier one.`;
}
