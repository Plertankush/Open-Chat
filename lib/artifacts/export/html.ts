import { flattenBlocks, stripLeadingTitle } from "../markdown";
import { inlineRuns, type ListItem, type MdNode, parseMarkdown, type Run } from "../markdown-ast";
import { type ArtifactStyle, fontsOf, onAccent, PAGE_WIDTH } from "../style";

const ESCAPES: Record<string, string> = { '"': "&quot;", "&": "&amp;", "'": "&#39;", "<": "&lt;", ">": "&gt;" };

/** Escapes text for HTML, in a body or in an attribute. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function runToHtml(run: Run): string {
  const text = escapeHtml(run.text);
  if (run.href) {
    return `<a href="${escapeHtml(run.href)}" rel="noopener noreferrer">${text}</a>`;
  }
  if (run.code) {
    return `<code>${text}</code>`;
  }
  if (run.bold) {
    return `<strong>${text}</strong>`;
  }
  return run.italic ? `<em>${text}</em>` : text;
}

const inline = (text: string) => inlineRuns(text).map(runToHtml).join("");

type ListTree = { item: ListItem; children: ListTree[] };

/** Turns the flat items (each with a depth) into a tree, so nested lists close properly. */
function buildListTree(items: readonly ListItem[]): ListTree[] {
  const roots: ListTree[] = [];
  const path: { depth: number; node: ListTree }[] = [];
  for (const item of items) {
    const node: ListTree = { children: [], item };
    while (path.length > 0 && path[path.length - 1].depth >= item.depth) {
      path.pop();
    }
    (path.length > 0 ? path[path.length - 1].node.children : roots).push(node);
    path.push({ depth: item.depth, node });
  }
  return roots;
}

function treeToHtml(tag: "ol" | "ul", nodes: readonly ListTree[]): string {
  const rows = nodes.map(({ item, children }) => {
    const box = item.checked === undefined ? "" : `<input type="checkbox" disabled${item.checked ? " checked" : ""}> `;
    return `<li>${box}${inline(item.text)}${children.length > 0 ? treeToHtml(tag, children) : ""}</li>`;
  });
  return `<${tag}>${rows.join("")}</${tag}>`;
}

const listToHtml = (ordered: boolean, items: readonly ListItem[]) => treeToHtml(ordered ? "ol" : "ul", buildListTree(items));

function nodeToHtml(node: MdNode): string {
  switch (node.type) {
    case "heading":
      return `<h${node.level}>${inline(node.text)}</h${node.level}>`;
    case "paragraph":
      return `<p>${inline(node.text)}</p>`;
    case "quote":
      return `<blockquote>${inline(node.text)}</blockquote>`;
    case "list":
      return listToHtml(node.ordered, node.items);
    case "code":
      return `<pre><code>${escapeHtml(node.text)}</code></pre>`;
    case "table":
      return `<table><thead><tr>${node.header.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr></thead><tbody>${node.rows.map((row) => `<tr>${node.header.map((_, column) => `<td>${inline(row[column] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    case "rule":
      return "<hr>";
  }
}

/** The body of a document as HTML. Blocks are written out as Markdown first; raw HTML in the source is escaped. */
export function markdownToHtml(markdown: string): string {
  return parseMarkdown(flattenBlocks(markdown)).map(nodeToHtml).join("\n");
}

/** The CSS of a page: every colour, font, size and shape comes from the style. */
function styles(style: ArtifactStyle): string {
  const fonts = fontsOf(style).css;
  const scale = style.headingScale / 1.2;
  const size = (em: number) => `${(em * scale).toFixed(2)}em`;
  const radius = `${style.radius}px`;
  const cardEdge = { flat: "", outlined: `border:1px solid ${style.border};`, raised: `border:1px solid ${style.border};box-shadow:0 2px 10px rgba(0,0,0,.14);` }[style.card];
  const cardTop = { bar: `border-top:4px solid ${style.accent};`, none: "", tint: `border-top:4px solid ${style.accent}59;` }[style.cardTop];
  const headings = {
    bar: `h1,h2,h3{border-left:5px solid ${style.accent};padding-left:.5em}`,
    caps: "h1,h2,h3,h4{text-transform:uppercase;letter-spacing:.04em}",
    plain: "",
    underline: `h1,h2{border-bottom:2px solid ${style.accent};padding-bottom:.2em}`,
  }[style.headingStyle];
  const zebra = style.table === "zebra" ? `tbody tr:nth-child(even){background:${style.surface}}` : "";
  const cell = style.table === "plain" ? "" : `th,td{border:1px solid ${style.border}}`;
  const cover = {
    band: `.cover{background:${style.accent};color:${onAccent(style)};padding:28px 32px;margin:-32px -32px 28px}`,
    full: `.cover{background:${style.accent};color:${onAccent(style)};padding:96px 32px;margin:-32px -32px 28px;min-height:40vh}`,
    none: `.cover{border-bottom:3px solid ${style.accent};padding-bottom:12px;margin-bottom:24px}`,
  }[style.cover];
  return `
*{box-sizing:border-box}
body{margin:0;padding:32px;background:${style.background};color:${style.text};font-family:${fonts.body};line-height:${style.lineHeight};font-size:${style.baseSize}px}
main{max-width:${PAGE_WIDTH[style.width]}px;margin:0 auto}
h1,h2,h3,h4,h5,h6{font-family:${fonts.heading};color:${style.heading};line-height:1.25;margin:1.6em 0 .5em}
h1{font-size:${size(2)}}h2{font-size:${size(1.5)}}h3{font-size:${size(1.2)}}
${headings}
p,ul,ol,blockquote,pre,table{margin:0 0 1em}
a{color:${style.link};text-decoration:underline}
code{font-family:${fonts.code};font-size:.9em;background:${style.codeBackground};color:${style.codeText};padding:.1em .35em;border-radius:${Math.min(style.radius, 6)}px}
pre{background:${style.codeBackground};color:${style.codeText};padding:14px;border-radius:${radius};overflow-x:auto;${cardEdge}${cardTop}}
pre code{background:none;color:inherit;padding:0}
blockquote{${cardEdge}border-left:4px solid ${style.accent};${cardTop}border-radius:${radius};padding:.4em 1em;color:${style.muted};background:${style.surface}}
table{border-collapse:collapse;width:100%;font-size:.95em}
th,td{padding:8px 10px;text-align:left;vertical-align:top}
th{background:${style.surface}}
${cell}
${zebra}
hr{border:0;border-top:1px solid ${style.border};margin:2em 0}
.muted{color:${style.muted}}
${cover}
.cover h1{margin:0;font-size:${size(2.2)};color:inherit;border:0;padding:0}
.cover p{margin:.4em 0 0;color:inherit}
@page{margin:18mm}
@media print{body{padding:0}.cover{margin:0 0 24px}table,pre,blockquote{break-inside:avoid}h2,h3{break-after:avoid}}
`;
}

type HtmlOptions = { title: string; style: ArtifactStyle; subtitle?: string };

/** A complete, self-contained HTML page in the chosen style: the HTML export, and the source of the PDF. */
export function toHtmlDocument(markdown: string, { title, style, subtitle }: HtmlOptions): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${styles(style)}</style>
</head>
<body>
<main>
<header class="cover"><h1>${escapeHtml(title)}</h1>${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}</header>
${markdownToHtml(stripLeadingTitle(markdown, title))}
</main>
</body>
</html>
`;
}
