import { downloadBlob, toFileName } from "@/lib/download";

/** The file types a chat or a reply can be saved as. */
export type ExportFormat = "pdf" | "text" | "markdown";

/** Formats in the order the menus list them. */
export const EXPORT_FORMATS: { format: ExportFormat; label: string }[] = [
  { format: "pdf", label: "Export as PDF" },
  { format: "text", label: "Export as Text" },
  { format: "markdown", label: "Export as Markdown" },
];

/** Removes Markdown marks (headings, bold, code ticks, link syntax) and keeps the words. */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`|~~)/g, "")
    .replace(/^>\s?/gm, "")
    .replace(/^---+$/gm, "");
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Opens the print dialog for a plain-text page, where "Save as PDF" makes the file. */
function printAsPdf(title: string, text: string): void {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font:14px/1.6 system-ui,sans-serif;margin:32px}h1{font-size:20px}pre{white-space:pre-wrap;font:inherit}</style></head><body><h1>${escapeHtml(title)}</h1><pre>${escapeHtml(text)}</pre></body></html>`;
  frame.onload = () => {
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), 1000);
  };
  document.body.append(frame);
}

/**
 * Saves Markdown content in the chosen format: a `.md` file, a `.txt` file, or a PDF through the print dialog.
 * @param title Used for the file name and the PDF heading.
 */
export function exportContent(title: string, markdown: string, format: ExportFormat): void {
  const fileName = toFileName(title);

  if (format === "markdown") {
    downloadBlob(`${fileName}.md`, new Blob([markdown], { type: "text/markdown" }));
    return;
  }

  const text = stripMarkdown(markdown);

  if (format === "text") {
    downloadBlob(`${fileName}.txt`, new Blob([text], { type: "text/plain" }));
    return;
  }

  printAsPdf(title, text);
}
