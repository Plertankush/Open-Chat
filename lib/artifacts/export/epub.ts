import { createZip } from "../../zip";
import { flattenBlocks, stripLeadingTitle } from "../markdown";
import { parseSections } from "../templates";
import { type ArtifactStyle, fontsOf } from "../style";
import { escapeHtml, markdownToHtml } from "./html";

/** An EPUB 3 e-book written by hand: one chapter for the introduction and one for each `##` section. */

const EPUB_MIME = "application/epub+zip";
const XHTML = "http://www.w3.org/1999/xhtml";

type Chapter = { id: string; title: string; markdown: string };

/** The e-book's HTML must be well-formed XML: the two void tags our writer emits are closed and their flags get values. */
const toXhtml = (html: string) => html.replace(/<hr>/g, "<hr/>").replace(/<input([^>]*?)>/g, (_tag, attributes: string) => `<input${attributes.replace(/ (disabled|checked)(?= |$)/g, ' $1="$1"')}/>`);

function chapters(markdown: string, title: string): Chapter[] {
  const body = flattenBlocks(stripLeadingTitle(markdown, title));
  const sections = parseSections(body);
  const intro = sections.length > 0 ? body.slice(0, sections[0].start).trim() : body.trim();
  const list: Chapter[] = [];
  if (intro !== "" || sections.length === 0) {
    list.push({ id: "c0", markdown: intro || `# ${title}`, title });
  }
  for (const section of sections) {
    list.push({ id: `c${list.length}`, markdown: body.slice(section.start, section.end), title: section.heading });
  }
  return list;
}

const chapterXhtml = (chapter: Chapter) => `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="${XHTML}" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(chapter.title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>${toXhtml(markdownToHtml(chapter.markdown))}</body></html>`;

const styleSheet = (style: ArtifactStyle) => {
  const fonts = fontsOf(style).css;
  return `body{font-family:${fonts.body};color:${style.text};line-height:${style.lineHeight}}h1,h2,h3,h4{font-family:${fonts.heading};color:${style.heading};line-height:1.25}h2{border-bottom:2px solid ${style.accent}}a{color:${style.link}}pre,code{font-family:${fonts.code};background:${style.codeBackground};color:${style.codeText}}pre{padding:.8em;white-space:pre-wrap;border-radius:${style.radius}px}table{border-collapse:collapse}th,td{border:1px solid ${style.border};padding:.3em .6em}blockquote{border-left:4px solid ${style.accent};margin-left:0;padding-left:1em;color:${style.muted}}`;
};

type EpubOptions = { title: string; style: ArtifactStyle; identifier: string; modified?: Date };

/** The document as an EPUB file. `identifier` should stay the same across exports of the same artifact. */
export function toEpub(markdown: string, { title, style, identifier, modified = new Date() }: EpubOptions): Blob {
  const parts = chapters(markdown, title);
  const stamp = `${modified.toISOString().slice(0, 19)}Z`;
  const container = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`;
  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">${escapeHtml(identifier)}</dc:identifier><dc:title>${escapeHtml(title)}</dc:title><dc:language>en</dc:language><meta property="dcterms:modified">${stamp}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/>${parts.map((part) => `<item id="${part.id}" href="${part.id}.xhtml" media-type="application/xhtml+xml"/>`).join("")}</manifest><spine>${parts.map((part) => `<itemref idref="${part.id}"/>`).join("")}</spine></package>`;
  const nav = `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="${XHTML}" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title></head><body><nav epub:type="toc"><h1>${escapeHtml(title)}</h1><ol>${parts.map((part) => `<li><a href="${part.id}.xhtml">${escapeHtml(part.title)}</a></li>`).join("")}</ol></nav></body></html>`;

  const blob = createZip([
    { content: "application/epub+zip", path: "mimetype" },
    { content: container, path: "META-INF/container.xml" },
    { content: opf, path: "OEBPS/content.opf" },
    { content: nav, path: "OEBPS/nav.xhtml" },
    { content: styleSheet(style), path: "OEBPS/style.css" },
    ...parts.map((part) => ({ content: chapterXhtml(part), path: `OEBPS/${part.id}.xhtml` })),
  ]);
  return new Blob([blob], { type: EPUB_MIME });
}
