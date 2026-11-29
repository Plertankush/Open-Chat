/**
 * Pure helpers for diagram artifacts: finding the Mermaid text inside an artifact, and giving a drawn SVG a fixed size.
 * No browser needed, so both are easy to test. The drawing itself lives in `export/diagram.ts`.
 */

/** The words a Mermaid diagram can start with (the diagram type line). */
const MERMAID_STARTS = [
  "flowchart", "graph", "sequenceDiagram", "classDiagram", "stateDiagram", "erDiagram", "journey", "gantt", "pie", "quadrantChart",
  "requirementDiagram", "gitGraph", "mindmap", "timeline", "sankey", "xychart", "block", "packet", "kanban", "architecture", "C4Context",
] as const;

const STARTS_WITH_DIAGRAM_TYPE = new RegExp(`^(?:${MERMAID_STARTS.join("|")})(?:-beta)?\\b`);
const MERMAID_FENCE = /```mermaid[^\n]*\n([\s\S]*?)\n```/;

/** The first line that is not blank, a `%%` comment, a `%%{init}` block or front matter. */
function firstContentLine(text: string): string {
  const lines = text.replace(/^---\n[\s\S]*?\n---\n/, "").split("\n");
  return lines.map((line) => line.trim()).find((line) => line !== "" && !line.startsWith("%%")) ?? "";
}

/** True when the text, from its first line, is a Mermaid diagram. */
export function isMermaidSource(text: string): boolean {
  return STARTS_WITH_DIAGRAM_TYPE.test(firstContentLine(text));
}

/** The Mermaid text of an artifact: the content itself when it is a diagram, otherwise the first ```mermaid block. `null` when there is none. */
export function extractMermaid(content: string): string | null {
  if (isMermaidSource(content)) {
    return content.trim();
  }
  const fenced = MERMAID_FENCE.exec(content);
  return fenced && isMermaidSource(fenced[1]) ? fenced[1].trim() : null;
}

const ROOT_TAG = /<svg\b[^>]*>/;

/**
 * Gives a drawn SVG a pixel width and height taken from its viewBox, and optionally a solid background.
 * Mermaid writes `width="100%"`, which a browser cannot turn into a bitmap size.
 */
export function sizeSvg(svg: string, options: { background?: string } = {}): string {
  const root = ROOT_TAG.exec(svg)?.[0];
  if (!root) {
    return svg;
  }
  const box = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(root);
  let sized = root;
  if (box) {
    const [, width, height] = box;
    sized = root
      .replace(/\s(?:width|height)="[^"]*"/g, "")
      .replace(/^<svg/, `<svg width="${Math.ceil(Number(width))}" height="${Math.ceil(Number(height))}"`);
    if (!/\sxmlns="/.test(sized)) {
      sized = sized.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
  }
  const background = options.background ? `<rect width="100%" height="100%" fill="${options.background}"/>` : "";
  return svg.replace(root, sized + background);
}
