import { DOCUMENT_TYPES, type DocumentTypeDef } from "./documents";
import type { ArtifactFamily } from "./family";
import { FORMATS, type FormatDef } from "./formats";

export { FAMILIES, FAMILY_LABEL, type ArtifactFamily, type Tier } from "./family";
export { DOCUMENT_TYPES, type DocumentTypeDef } from "./documents";
export { FORMATS, type FormatDef } from "./formats";

/**
 * The registry of everything Planwise can make. A *type* says what the deliverable is (a PRD); a *format*
 * says how it is stored and saved (Markdown, DOCX). The lists live in formats.ts and documents.ts; the
 * categories the person picks from live in catalog.ts.
 */

/** One entry of the 112 types the person can start from. */
export type ArtifactTypeDef = {
  id: string;
  label: string;
  family: ArtifactFamily;
  kind: "format" | "document";
  /** Section headings for a document type, empty for a plain format. */
  sections: readonly string[];
  exports: readonly string[];
  cited: boolean;
  /** The format the content is stored as, when it is not the default for the family. */
  storedAs?: string;
};

export const ARTIFACT_TYPES: readonly ArtifactTypeDef[] = [
  ...FORMATS.map((item): ArtifactTypeDef => ({ cited: false, exports: [item.id], family: item.family, id: item.id, kind: "format", label: item.label, sections: [] })),
  ...DOCUMENT_TYPES.map((item): ArtifactTypeDef => ({ cited: item.cited, exports: item.exports, family: item.family, id: item.id, kind: "document", label: item.label, sections: item.sections, storedAs: item.storedAs })),
];

const TYPES_BY_ID = new Map(ARTIFACT_TYPES.map((item) => [item.id, item]));
const FORMATS_BY_ID = new Map(FORMATS.map((item) => [item.id, item]));
const DOCUMENT_TYPES_BY_ID = new Map(DOCUMENT_TYPES.map((item) => [item.id, item]));

export const getType = (id: string): ArtifactTypeDef | undefined => TYPES_BY_ID.get(id);
export const getFormat = (id: string): FormatDef | undefined => FORMATS_BY_ID.get(id);
export const getDocumentType = (id: string): DocumentTypeDef | undefined => DOCUMENT_TYPES_BY_ID.get(id);

/** The four kinds the app stored before types existed, and the family each one opens as. */
export const LEGACY_KIND_FAMILY = { code: "code", image: "image", sheet: "sheet", text: "document" } as const satisfies Record<string, ArtifactFamily>;
export const LEGACY_KIND_TYPE = { code: "txt", image: "png", sheet: "csv", text: "md" } as const;

/** The four kinds the older chat panel understands. Newer families are saved under the nearest one, so that panel still opens them. */
export const LEGACY_KIND_OF_FAMILY = { code: "code", diagram: "code", document: "text", image: "image", package: "code", sheet: "sheet", slides: "text", web: "code" } as const satisfies Record<ArtifactFamily, "text" | "code" | "sheet" | "image">;

/** What an artifact opens as: its own type, or the nearest one for an artifact saved before types existed. */
export function resolveArtifact(document: { typeId?: string | null; kind: keyof typeof LEGACY_KIND_TYPE }): { typeId: string; family: ArtifactFamily } {
  const own = document.typeId ? TYPES_BY_ID.get(document.typeId) : undefined;
  return own ? { family: own.family, typeId: own.id } : { family: LEGACY_KIND_FAMILY[document.kind], typeId: LEGACY_KIND_TYPE[document.kind] };
}
