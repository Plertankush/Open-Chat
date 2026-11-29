import { sizeSvg } from "../diagram-source";

/** Draws Mermaid text as an SVG. Needs a browser (Mermaid measures text in the page), so the library loads only when a diagram is exported. */

let counter = 0;

/**
 * `securityLevel: "strict"` stops scripts and click handlers inside the diagram, and `htmlLabels: false` writes labels as plain SVG
 * text, which keeps the picture safe to turn into a PNG.
 */
export async function renderMermaidSvg(source: string): Promise<string> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    flowchart: { htmlLabels: false },
    htmlLabels: false,
    securityLevel: "strict",
    startOnLoad: false,
    style: "neutral",
  });
  counter += 1;
  const { svg } = await mermaid.render(`planwise-diagram-${counter}`, source);
  return sizeSvg(svg, { background: "#ffffff" });
}
