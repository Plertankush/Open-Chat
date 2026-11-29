import { createZip } from "../../zip";
import { flattenBlocks, stripLeadingTitle } from "../markdown";
import { inlineRuns, type ListItem, type MdNode, parseMarkdown, type Run } from "../markdown-ast";
import { type ArtifactStyle, fontsOf, onAccent } from "../style";

/**
 * A real Word file written straight from the document structure (headings, lists, tables), not a picture of the page.
 * It is built by hand as Office Open XML, so no library is needed.
 */

const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const MAX_LIST_LEVEL = 3;
const PAGE_WIDTH = 9026;
const XML_ESCAPES: Record<string, string> = { '"': "&quot;", "&": "&amp;", "<": "&lt;", ">": "&gt;" };
// biome-ignore lint/suspicious/noControlCharactersInRegex: XML 1.0 forbids these characters
const INVALID_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

const escapeXml = (text: string) => text.replace(INVALID_XML, "").replace(/[&<>"]/g, (char) => XML_ESCAPES[char]);
const hex = (color: string) => color.replace("#", "").toUpperCase();

type Build = { style: ArtifactStyle; links: string[]; orderedLists: number };

function runProperties(run: Run, build: Build, base: { bold?: boolean; color?: string; size?: number } = {}): string {
  const { style } = build;
  const code = fontsOf(style).office.code;
  const parts = [
    run.code ? `<w:rFonts w:ascii="${code}" w:hAnsi="${code}" w:cs="${code}"/>` : "",
    run.bold || base.bold ? "<w:b/>" : "",
    run.italic ? "<w:i/>" : "",
    run.href ? `<w:color w:val="${hex(style.link)}"/><w:u w:val="single"/>` : run.code ? `<w:color w:val="${hex(style.codeText)}"/>` : base.color ? `<w:color w:val="${base.color}"/>` : "",
    run.code ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(style.codeBackground)}"/>` : "",
    base.size ? `<w:sz w:val="${base.size}"/>` : "",
  ].join("");
  return parts ? `<w:rPr>${parts}</w:rPr>` : "";
}

function runXml(run: Run, build: Build, base?: { bold?: boolean; color?: string; size?: number }): string {
  const content = `<w:r>${runProperties(run, build, base)}<w:t xml:space="preserve">${escapeXml(run.text)}</w:t></w:r>`;
  if (!run.href) {
    return content;
  }
  build.links.push(run.href);
  return `<w:hyperlink r:id="rIdLink${build.links.length}">${content}</w:hyperlink>`;
}

const textRuns = (text: string, build: Build, base?: { bold?: boolean; color?: string; size?: number }) => inlineRuns(text).map((run) => runXml(run, build, base)).join("");

const paragraph = (inner: string, properties = "") => `<w:p>${properties ? `<w:pPr>${properties}</w:pPr>` : ""}${inner}</w:p>`;

function listXml(ordered: boolean, items: readonly ListItem[], build: Build): string {
  let numId = 1;
  if (ordered) {
    build.orderedLists += 1;
    numId = build.orderedLists + 1;
  }
  return items
    .map((item) => {
      const mark = item.checked === undefined ? "" : item.checked ? "☑ " : "☐ ";
      const level = Math.min(item.depth, MAX_LIST_LEVEL);
      return paragraph(textRuns(`${mark}${item.text}`, build), `<w:numPr><w:ilvl w:val="${level}"/><w:numId w:val="${numId}"/></w:numPr><w:spacing w:after="60"/>`);
    })
    .join("");
}

function cellXml(text: string, width: number, build: Build, header: boolean): string {
  const shade = header ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(build.style.surface)}"/>` : "";
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${shade}</w:tcPr>${paragraph(textRuns(text, build, { bold: header }), '<w:spacing w:before="40" w:after="40"/>')}</w:tc>`;
}

function tableXml(header: readonly string[], rows: readonly string[][], build: Build): string {
  const columns = Math.max(header.length, 1);
  const width = Math.floor(PAGE_WIDTH / columns);
  const border = build.style.table === "plain" ? "none" : "single";
  const line = (side: string) => `<w:${side} w:val="${border}" w:sz="4" w:space="0" w:color="${hex(build.style.border)}"/>`;
  const borders = `<w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(line).join("")}</w:tblBorders>`;
  const grid = `<w:tblGrid>${header.map(() => `<w:gridCol w:w="${width}"/>`).join("")}</w:tblGrid>`;
  const head = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${header.map((cell) => cellXml(cell, width, build, true)).join("")}</w:tr>`;
  const body = rows.map((row) => `<w:tr>${header.map((_, column) => cellXml(row[column] ?? "", width, build, false)).join("")}</w:tr>`).join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="${PAGE_WIDTH}" w:type="dxa"/>${borders}<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>${grid}${head}${body}</w:tbl>${paragraph("")}`;
}

function nodeXml(node: MdNode, build: Build): string {
  switch (node.type) {
    case "heading":
      return paragraph(textRuns(node.text, build), `<w:pStyle w:val="Heading${node.level}"/>`);
    case "paragraph":
      return paragraph(textRuns(node.text, build), '<w:spacing w:after="140"/>');
    case "quote":
      return paragraph(textRuns(node.text, build), '<w:pStyle w:val="Quote"/>');
    case "list":
      return listXml(node.ordered, node.items, build);
    case "code":
      return (
        node.text
          .split("\n")
          .map((line) => paragraph(runXml({ text: line }, build), '<w:pStyle w:val="Code"/>'))
          .join("") + paragraph("", '<w:spacing w:after="60"/>')
      );
    case "table":
      return tableXml(node.header, node.rows, build);
    case "rule":
      return paragraph("", `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="${hex(build.style.border)}"/></w:pBdr>`);
  }
}

function coverXml(title: string, subtitle: string | undefined, build: Build): string {
  const { style } = build;
  const banded = style.cover !== "none";
  const colour = banded ? hex(onAccent(style)) : hex(style.text);
  const shading = banded ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(style.accent)}"/>` : `<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="4" w:color="${hex(style.accent)}"/></w:pBdr>`;
  const spacing = style.cover === "full" ? '<w:spacing w:before="2400" w:after="240"/>' : '<w:spacing w:before="120" w:after="120"/>';
  const head = paragraph(textRuns(title, build, { bold: true, color: colour, size: 52 }), `${shading}${spacing}`);
  const sub = subtitle ? paragraph(textRuns(subtitle, build, { color: banded ? colour : hex(style.muted), size: 24 }), `${banded ? shading : ""}<w:spacing w:after="360"/>`) : "";
  return head + sub;
}

function stylesXml(style: ArtifactStyle): string {
  const { heading, body, code } = fontsOf(style).office;
  const bodySize = Math.round(style.baseSize * 1.375);
  const sizes = [36, 30, 26, 24, 22, 22].map((size) => Math.round((size * style.headingScale) / 1.2));
  const headings = sizes
    .map((size, index) => {
      const border =
        style.headingStyle === "underline" && index <= 1
          ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="${hex(style.accent)}"/></w:pBdr>`
          : style.headingStyle === "bar" && index <= 2
            ? `<w:pBdr><w:left w:val="single" w:sz="24" w:space="6" w:color="${hex(style.accent)}"/></w:pBdr>`
            : "";
      const caps = style.headingStyle === "caps" && index <= 3 ? "<w:caps/>" : "";
      return `<w:style w:type="paragraph" w:styleId="Heading${index + 1}"><w:name w:val="heading ${index + 1}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/>${border}<w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="${index}"/></w:pPr><w:rPr><w:rFonts w:ascii="${heading}" w:hAnsi="${heading}" w:cs="${heading}"/><w:b/>${caps}<w:color w:val="${hex(style.heading)}"/><w:sz w:val="${size}"/></w:rPr></w:style>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${NS}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${body}" w:hAnsi="${body}" w:cs="${body}"/><w:color w:val="${hex(style.text)}"/><w:sz w:val="${bodySize}"/><w:szCs w:val="${bodySize}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="${Math.round(style.lineHeight * 187.5)}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
${headings}
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="${hex(style.codeBackground)}"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="120" w:right="120"/></w:pPr><w:rPr><w:rFonts w:ascii="${code}" w:hAnsi="${code}" w:cs="${code}"/><w:color w:val="${hex(style.codeText)}"/><w:sz w:val="19"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${hex(style.accent)}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${hex(style.surface)}"/><w:ind w:left="240"/></w:pPr><w:rPr><w:color w:val="${hex(style.muted)}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="${hex(style.muted)}"/><w:sz w:val="18"/></w:rPr></w:style>
</w:styles>`;
}

function numberingXml(orderedLists: number): string {
  const bullets = ["•", "–", "▪", "•"];
  const formats = ["decimal", "lowerLetter", "lowerRoman", "decimal"];
  const level = (index: number, format: string, text: string) => `<w:lvl w:ilvl="${index}"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + index * 360}" w:hanging="360"/></w:pPr></w:lvl>`;
  const bulletLevels = bullets.map((mark, index) => level(index, "bullet", mark)).join("");
  const numberLevels = formats.map((format, index) => level(index, format, `%${index + 1}.`)).join("");
  const nums = Array.from({ length: orderedLists }, (_, index) => `<w:num w:numId="${index + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${bulletLevels}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${numberLevels}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${nums}</w:numbering>`;
}

const footerXml = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr ${NS}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;

function relationshipsXml(links: readonly string[]): string {
  const fixed = [
    ["rIdStyles", "styles", "styles.xml"],
    ["rIdNumbering", "numbering", "numbering.xml"],
    ["rIdFooter", "footer", "footer1.xml"],
  ].map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`);
  const external = links.map((href, index) => `<Relationship Id="rIdLink${index + 1}" Type="${REL}/hyperlink" Target="${escapeXml(href)}" TargetMode="External"/>`);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${[...fixed, ...external].join("")}</Relationships>`;
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`;

const SECTION = '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';

type DocxOptions = { title: string; style: ArtifactStyle; subtitle?: string };

/** The document as a Word file in the chosen style. */
export function toDocx(markdown: string, { title, style, subtitle }: DocxOptions): Blob {
  const build: Build = { links: [], orderedLists: 0, style };
  const nodes = parseMarkdown(flattenBlocks(stripLeadingTitle(markdown, title)));
  const body = coverXml(title, subtitle, build) + nodes.map((node) => nodeXml(node, build)).join("");
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${NS}><w:body>${body}${SECTION}</w:body></w:document>`;

  const blob = createZip([
    { content: CONTENT_TYPES, path: "[Content_Types].xml" },
    { content: ROOT_RELS, path: "_rels/.rels" },
    { content: document, path: "word/document.xml" },
    { content: stylesXml(style), path: "word/styles.xml" },
    { content: numberingXml(build.orderedLists), path: "word/numbering.xml" },
    { content: footerXml(), path: "word/footer1.xml" },
    { content: relationshipsXml(build.links), path: "word/_rels/document.xml.rels" },
  ]);
  return new Blob([blob], { type: DOCX_MIME });
}
