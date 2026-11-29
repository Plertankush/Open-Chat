import { toFileName } from "../../download";
import { extractMermaid } from "../diagram-source";
import { sheetsToSql } from "../sheet-sql";
import { createTar, createTarGz } from "../../tar";
import { createZip } from "../../zip";
import { flattenBlocks, toPlainText } from "../markdown";
import { redactSecrets, sanitizeEnvTemplate } from "../secrets";
import { resolveStyle } from "../style";
import { type ArtifactFamily, type ArtifactTypeDef, getFormat, getType } from "../types";
import { parseWorkbook, type Sheet } from "../workbook";
import { toDocx } from "./docx";
import { toEpub } from "./epub";
import { toHtmlDocument } from "./html";
import { toPptx } from "./pptx";
import { toSlidesHtml } from "./slides-html";
import { toXlsx } from "./xlsx";

/** One entry point for every export: `buildExport(input, target)`. The menu lists only the targets a type offers. */

export type ExportInput = {
  title: string;
  typeId: string;
  family: ArtifactFamily;
  content: string;
  /** The artifact's stored look (see lib/artifacts/style.ts). Anything invalid is replaced by plain values. */
  style?: unknown;
  version: number;
  artifactId?: string;
};

export type ExportOutcome =
  | { kind: "file"; filename: string; blob: Blob }
  /** A page to print; the person saves it as PDF from the print dialog. */
  | { kind: "print"; html: string }
  /** Not available yet, with the reason in plain words. */
  | { kind: "later"; reason: string };

export type ExportTarget = { id: string; label: string; ready: boolean; reason?: string };

const NEEDS_CONVERTER = "Needs the server-side converter, which comes with the backend.";
const NEEDS_DIAGRAM = "Only Mermaid diagrams can be drawn as SVG or PNG here. Export the diagram source instead.";
const NO_DIAGRAM = "No Mermaid diagram was found in this artifact.";
const NO_SQL = "There is nothing to put in a database: add a header row to a sheet, or SQL to the file.";
const NOT_YET = "Not built yet.";

/** The file name an export gets: `Planwise-<title>-v<version>.<ext>`. */
export const exportFileName = (title: string, version: number, ext: string) => `Planwise-${toFileName(title)}-v${version}.${ext}`;

const later = (reason: string): ExportOutcome => ({ kind: "later", reason });

function file(input: ExportInput, ext: string, data: BlobPart, mime: string, fixedName?: string): ExportOutcome {
  return { blob: new Blob([data], { type: mime }), filename: fixedName ?? exportFileName(input.title, input.version, ext), kind: "file" };
}

const looksLikeSvg = (content: string) => content.trimStart().startsWith("<");
const isWorkbookJson = (content: string) => content.trimStart().startsWith("{");

const csvCell = (cell: string) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell);
const toCsv = (rows: readonly string[][]) => rows.map((row) => row.map(csvCell).join(",")).join("\n");
const toTsv = (rows: readonly string[][]) => rows.map((row) => row.map((cell) => cell.replace(/[\t\n]/g, " ")).join("\t")).join("\n");

function sheetToMarkdown(sheets: readonly Sheet[]): string {
  return sheets
    .map(({ name, rows }) => {
      const [header = [], ...body] = rows;
      const cell = (value: string) => value.replace(/\|/g, "\\|");
      return [`## ${name}`, "", `| ${header.map(cell).join(" | ")} |`, `|${header.map(() => " --- ").join("|")}|`, ...body.map((row) => `| ${header.map((_, index) => cell(row[index] ?? "")).join(" | ")} |`)].join("\n");
    })
    .join("\n\n");
}

function packageFiles(content: string): Record<string, string> | null {
  try {
    const data: unknown = JSON.parse(content);
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      return null;
    }
    return Object.fromEntries(Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  } catch {
    return null;
  }
}

const safeEntries = (files: Record<string, string>) => Object.entries(files).map(([path, content]) => ({ content: /(^|\/)\.env(\.|$)/.test(path) ? sanitizeEnvTemplate(content) : redactSecrets(content), path: path.replace(/^\/+/, "") }));

async function fromImage(input: ExportInput, target: string): Promise<ExportOutcome> {
  const mime = ({ jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const)[target as "jpg" | "png" | "webp"];
  if (!mime) {
    return later(NOT_YET);
  }
  if (!looksLikeSvg(input.content) && target === "png") {
    return file(input, "png", Uint8Array.from(atob(input.content), (char) => char.charCodeAt(0)), "image/png");
  }
  const { rasterize, svgDataUrl } = await import("./browser");
  const source = looksLikeSvg(input.content) ? svgDataUrl(input.content) : `data:image/png;base64,${input.content}`;
  return file(input, target, await rasterize(source, mime), mime);
}

/** Mermaid text as source (`mermaid`), a vector picture (`svg`) or a bitmap (`png`). Anything that goes wrong answers "later" with the reason. */
async function fromDiagram(input: ExportInput, target: string): Promise<ExportOutcome> {
  const source = extractMermaid(input.content);
  if (!source) {
    return later(NO_DIAGRAM);
  }
  if (target === "mermaid") {
    return file(input, "mmd", `${source}\n`, "text/plain");
  }
  try {
    const { renderMermaidSvg } = await import("./diagram");
    const svg = await renderMermaidSvg(source);
    if (target === "svg") {
      return file(input, "svg", svg, "image/svg+xml");
    }
    const { rasterize, svgDataUrl } = await import("./browser");
    return file(input, "png", await rasterize(svgDataUrl(svg), "image/png"), "image/png");
  } catch (error) {
    return later(`The diagram could not be drawn${error instanceof Error ? `: ${error.message}` : "."}`);
  }
}

async function fromDocument(input: ExportInput, target: string): Promise<ExportOutcome> {
  const style = resolveStyle(input.style);
  const options = { subtitle: `Version ${input.version}`, style, title: input.title };
  switch (target) {
    case "md":
    case "mdx":
      return file(input, target, flattenBlocks(input.content), "text/markdown");
    case "txt":
      return file(input, "txt", toPlainText(input.content), "text/plain");
    case "docx":
      return file(input, "docx", toDocx(input.content, options), "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    case "epub":
      return file(input, "epub", toEpub(input.content, { identifier: `planwise:${input.artifactId ?? input.typeId}`, style, title: input.title }), "application/epub+zip");
    case "pdf":
      return { html: toHtmlDocument(input.content, options), kind: "print" };
    case "html":
      return file(input, "html", toHtmlDocument(input.content, options), "text/html");
    case "svg":
    case "png":
    case "mermaid":
      return fromDiagram(input, target);
    default:
      return later(NOT_YET);
  }
}

async function fromSlides(input: ExportInput, target: string): Promise<ExportOutcome> {
  const style = resolveStyle(input.style);
  switch (target) {
    case "pptx":
      return file(input, "pptx", await toPptx(input.content, { style, title: input.title }), "application/vnd.openxmlformats-officedocument.presentationml.presentation");
    case "pdf-slides":
      return { html: toSlidesHtml(input.content, { style, title: input.title }), kind: "print" };
    case "html-slides":
      return file(input, "html", toSlidesHtml(input.content, { style, title: input.title }), "text/html");
    case "md-slides":
      return file(input, "md", input.content, "text/markdown");
    default:
      return later(NEEDS_CONVERTER);
  }
}

async function fromSheet(input: ExportInput, target: string): Promise<ExportOutcome> {
  const style = resolveStyle(input.style);
  const { sheets } = parseWorkbook(input.content);
  const first = sheets[0]?.rows ?? [];
  switch (target) {
    case "csv":
      return file(input, "csv", isWorkbookJson(input.content) ? toCsv(first) : input.content, "text/csv");
    case "tsv":
      return file(input, "tsv", toTsv(first), "text/tab-separated-values");
    case "xlsx":
      return file(input, "xlsx", toXlsx(input.content, { style }), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    case "md":
      return file(input, "md", `# ${input.title}\n\n${sheetToMarkdown(sheets)}\n`, "text/markdown");
    case "sqlite":
      return fromSql(input, sheetsToSql(sheets));
    case "pdf":
      return { html: toHtmlDocument(sheetToMarkdown(sheets), { subtitle: `Version ${input.version}`, style, title: input.title }), kind: "print" };
    default:
      return later(NOT_YET);
  }
}

/** A SQLite database file built from SQL text (any code file) or from the sheets of a workbook (one table per sheet). */
async function fromSql(input: ExportInput, sql: string): Promise<ExportOutcome> {
  if (sql.trim() === "") {
    return later(NO_SQL);
  }
  try {
    const { buildSqliteDatabase } = await import("./sqlite");
    return file(input, "sqlite", await buildSqliteDatabase(sql), "application/vnd.sqlite3");
  } catch (error) {
    return later(`The database could not be built${error instanceof Error ? `: ${error.message}` : "."}`);
  }
}

async function fromPackage(input: ExportInput, target: string): Promise<ExportOutcome> {
  const files = packageFiles(input.content);
  if (!files) {
    return later("This package could not be read as a list of files.");
  }
  const entries = safeEntries(files);
  switch (target) {
    case "md":
      return file(input, "md", `# ${input.title}\n\n${entries.map((entry) => `## ${entry.path}\n\n\`\`\`\n${entry.content}\n\`\`\``).join("\n\n")}\n`, "text/markdown");
    case "tar":
      return file(input, "tar", createTar(entries), "application/x-tar");
    case "tar-gz":
      return file(input, "tar.gz", await createTarGz(entries), "application/gzip");
    default:
      return file(input, "zip", createZip(entries), "application/zip");
  }
}

function fromText(input: ExportInput, target: string): ExportOutcome {
  const format = getFormat(target);
  if (target === "md") {
    return file(input, "md", `# ${input.title}\n\n\`\`\`\n${input.content}\n\`\`\`\n`, "text/markdown");
  }
  if (!format) {
    return later(NOT_YET);
  }
  const content = target === "env" ? sanitizeEnvTemplate(input.content) : redactSecrets(input.content);
  return file(input, format.ext, content, format.mime, format.fileName);
}

const FAMILY_TARGETS: Partial<Record<ArtifactFamily, readonly string[]>> = {
  document: ["pdf", "docx", "md", "txt", "epub"],
  package: ["zip", "tar", "tar-gz", "md"],
  sheet: ["xlsx", "csv", "tsv", "sqlite", "md"],
  slides: ["pptx", "pdf-slides", "html-slides", "md-slides"],
  web: ["zip", "tar", "tar-gz", "md"],
};

/** Diagram types whose source this app cannot draw. Every other diagram type is Mermaid text. */
const SOURCE_ONLY_DIAGRAMS = new Set(["plantuml", "d2", "bpmn", "drawio"]);
const isMermaidType = (typeId: string) => !SOURCE_ONLY_DIAGRAMS.has(typeId);

/** The export ids a type offers: a document type lists its own; a file format offers its family's usual targets, and a source file itself. */
function targetIds(type: ArtifactTypeDef, family: ArtifactFamily): readonly string[] {
  if (type.kind === "document") {
    return type.exports;
  }
  if (family === "diagram" && isMermaidType(type.id)) {
    return [type.id, "svg", "png", "md"];
  }
  return FAMILY_TARGETS[family] ?? [type.id, "md"];
}

const DOCUMENT_READY = new Set(["md", "mdx", "txt", "pdf", "docx", "epub", "html", "svg", "png", "mermaid"]);
const SHEET_READY = new Set(["csv", "tsv", "xlsx", "sqlite", "md", "pdf"]);
const SLIDES_READY = new Set(["pptx", "pdf-slides", "html-slides", "md-slides"]);
const PACKAGE_READY = new Set(["zip", "tar", "tar-gz", "md"]);

function unavailableReason(family: ArtifactFamily, id: string, kind: ArtifactTypeDef["kind"], typeId: string): string | undefined {
  const format = getFormat(id);
  if (format?.tier === "P3") {
    return NEEDS_CONVERTER;
  }
  switch (family) {
    case "document":
      return DOCUMENT_READY.has(id) ? undefined : format?.family === "diagram" ? NEEDS_DIAGRAM : NOT_YET;
    case "sheet":
      return SHEET_READY.has(id) ? undefined : NOT_YET;
    case "slides":
      return SLIDES_READY.has(id) ? undefined : NOT_YET;
    case "diagram":
      return format?.family === "diagram" || id === "md" || ((id === "svg" || id === "png") && isMermaidType(typeId)) ? undefined : NEEDS_DIAGRAM;
    case "image":
      return ["svg", "png", "jpg", "webp"].includes(id) || (id === "pdf" && kind === "document") ? undefined : NOT_YET;
    case "package":
    case "web":
      return PACKAGE_READY.has(id) ? undefined : NOT_YET;
    default:
      return undefined;
  }
}

/** The targets the type offers, each marked ready or not yet. */
export function exportTargets(typeId: string, family?: ArtifactFamily): ExportTarget[] {
  const type = getType(typeId);
  if (!type) {
    return [];
  }
  const kind = family ?? type.family;
  return targetIds(type, kind).map((id) => {
    const reason = unavailableReason(kind, id, type.kind, typeId);
    return { id, label: getFormat(id)?.label ?? id.toUpperCase(), ready: reason === undefined, reason };
  });
}

/** Makes the export. Something that is simply not available answers "later" with the reason, and never throws. */
export async function buildExport(input: ExportInput, target: string): Promise<ExportOutcome> {
  const reason = unavailableReason(input.family, target, getType(input.typeId)?.kind ?? "format", input.typeId);
  if (reason) {
    return later(reason);
  }
  switch (input.family) {
    case "document":
      return fromDocument(input, target);
    case "sheet":
      return fromSheet(input, target);
    case "slides":
      return fromSlides(input, target);
    case "image":
      return target === "svg" ? file(input, "svg", input.content, "image/svg+xml") : fromImage(input, target);
    case "package":
    case "web":
      return fromPackage(input, target);
    case "diagram":
      return target === "svg" || target === "png" ? fromDiagram(input, target) : fromText(input, target);
    default:
      return target === "sqlite" ? fromSql(input, input.content) : fromText(input, target);
  }
}
