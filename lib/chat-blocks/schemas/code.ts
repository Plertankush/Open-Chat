import { z } from "zod";
import { base, count, short } from "./base";

const filename = short.optional();
const source = z.string().max(100_000);

/** Groups E: code and files. */
export const codeBlock = z.object({
  ...base,
  code: source,
  filename,
  language: short.optional(),
  type: z.literal("code-block"),
});

export const terminalBlock = z.object({
  ...base,
  cwd: short.optional(),
  lines: z.array(z.object({ kind: z.enum(["command", "output", "error"]), text: z.string().max(2000) })).max(300),
  type: z.literal("terminal-block"),
});

export const filePreview = z.object({
  ...base,
  artifactId: z.string().max(80).optional(),
  fileId: z.string().max(80).optional(),
  type: z.literal("file-preview"),
});

/** A folder tree. `children` hold the same shape and are drawn to a maximum depth. */
export const fileNode = z.object({
  children: z.array(z.unknown()).max(200).optional(),
  name: short,
  note: short.optional(),
});

export const fileTree = z.object({ ...base, root: fileNode, type: z.literal("file-tree") });

export const diffBlock = z.object({
  ...base,
  after: source,
  before: source,
  language: short.optional(),
  type: z.literal("diff-block"),
});

const image = z.object({ alt: short, caption: short.optional(), src: z.string().max(2000) });

export const imagePreview = z.object({ ...base, ...image.shape, type: z.literal("image-preview") });

export const imageGroup = z.object({
  ...base,
  images: z.array(image).max(24),
  layout: z.enum(["grid", "carousel"]).optional(),
  type: z.literal("image-group"),
});

export const downloadLink = z.object({
  ...base,
  artifactId: z.string().max(80).optional(),
  fileId: z.string().max(80).optional(),
  format: short.optional(),
  label: short,
  size: short.optional(),
  type: z.literal("download-link"),
  url: z.string().max(2000).optional(),
});

export const codeTabs = z.object({
  ...base,
  files: z.array(z.object({ code: source, filename: short, language: short.optional() })).min(1).max(12),
  type: z.literal("code-tabs"),
});

export const jsonViewer = z.object({
  ...base,
  data: z.unknown(),
  expandDepth: count.min(0).max(6).optional(),
  type: z.literal("json-viewer"),
});

export const codeSchemas = [
  codeBlock,
  terminalBlock,
  filePreview,
  fileTree,
  diffBlock,
  imagePreview,
  imageGroup,
  downloadLink,
  codeTabs,
  jsonViewer,
] as const;

