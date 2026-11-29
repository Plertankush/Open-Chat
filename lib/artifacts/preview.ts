import { toHtmlDocument } from "./export/html";
import { toSlidesHtml } from "./export/slides-html";
import { svgDataUrl } from "./export/browser";
import { resolveStyle } from "./style";
import { type ArtifactFamily, getFormat } from "./types";
import { parseWorkbook, type Sheet } from "./workbook";

/**
 * What the preview shows for an artifact. Documents and slides are drawn from the same themed HTML the exports use,
 * so what you see is what you download.
 */

export type PreviewInput = { title: string; typeId: string; family: ArtifactFamily; content: string; style?: unknown; version: number };

export type ProjectFile = { path: string; content: string };

export type Preview =
  /** A complete HTML page for a sandboxed frame. `scripts` is true only for pages this app generated (the slideshow). */
  | { kind: "page"; html: string; scripts: boolean }
  | { kind: "sheet"; sheets: Sheet[] }
  | { kind: "image"; src: string }
  /** Mermaid text that the chat renderer can draw. */
  | { kind: "diagram"; source: string }
  | { kind: "files"; files: ProjectFile[] }
  | { kind: "code"; text: string };

const looksLikeHtml = (content: string) => /^\s*(<!doctype html|<html|<body|<div|<main|<section)/i.test(content);

/** The files of a package or web project, in the order stored. Null when the content is not a file map. */
export function projectFiles(content: string): ProjectFile[] | null {
  try {
    const data: unknown = JSON.parse(content);
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      return null;
    }
    return Object.entries(data)
      .filter((entry): entry is [string, string] => typeof entry[1] === "string")
      .map(([path, text]) => ({ content: text, path }));
  } catch {
    return null;
  }
}

function previewImage(content: string): Preview {
  const trimmed = content.trimStart();
  return { kind: "image", src: trimmed.startsWith("<") ? svgDataUrl(content) : `data:image/png;base64,${content}` };
}

function previewProject(content: string): Preview {
  const files = projectFiles(content);
  if (files) {
    return { files, kind: "files" };
  }
  return looksLikeHtml(content) ? { html: content, kind: "page", scripts: false } : { kind: "code", text: content };
}

/** Works out what to draw for the artifact's current content. */
export function buildPreview(input: PreviewInput): Preview {
  const style = resolveStyle(input.style);
  switch (input.family) {
    case "document":
      return { html: toHtmlDocument(input.content, { subtitle: `Version ${input.version}`, style, title: input.title }), kind: "page", scripts: false };
    case "slides":
      return { html: toSlidesHtml(input.content, { style, title: input.title }), kind: "page", scripts: true };
    case "sheet":
      return { kind: "sheet", sheets: parseWorkbook(input.content).sheets };
    case "image":
      return previewImage(input.content);
    case "diagram":
      return getFormat(input.typeId)?.ext === "mmd" ? { kind: "diagram", source: input.content } : { kind: "code", text: input.content };
    case "package":
    case "web":
      return previewProject(input.content);
    default:
      return { kind: "code", text: input.content };
  }
}

/** True when the content can be edited as text. A raster image is stored as base64 and is not. */
export function isTextEditable(family: ArtifactFamily, content: string): boolean {
  return family !== "image" || content.trimStart().startsWith("<");
}
