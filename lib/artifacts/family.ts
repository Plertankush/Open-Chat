/** The eight kinds of artifact. A family decides how it previews, edits and exports. */

export const FAMILIES = ["document", "code", "sheet", "slides", "diagram", "image", "web", "package"] as const;
export type ArtifactFamily = (typeof FAMILIES)[number];

export const FAMILY_LABEL: Record<ArtifactFamily, string> = {
  code: "Code",
  diagram: "Diagram",
  document: "Document",
  image: "Design",
  package: "Package",
  sheet: "Spreadsheet",
  slides: "Slides",
  web: "Web project",
};

/** P1 is built first, P2 next, P3 needs a server-side converter. */
export type Tier = "P1" | "P2" | "P3";
