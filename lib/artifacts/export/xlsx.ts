import { createZip } from "../../zip";
import { type ArtifactStyle, fontsOf } from "../style";
import { columnName, isFormula, isNumber, parseWorkbook, type Sheet } from "../workbook";

/** An Excel file written by hand as Office Open XML. Formulas stay formulas: Excel works them out when the file opens. */

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const MIN_WIDTH = 8;
const MAX_WIDTH = 60;
const XML_ESCAPES: Record<string, string> = { '"': "&quot;", "&": "&amp;", "<": "&lt;", ">": "&gt;" };
// biome-ignore lint/suspicious/noControlCharactersInRegex: XML 1.0 forbids these characters
const INVALID_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

const escapeXml = (text: string) => text.replace(INVALID_XML, "").replace(/[&<>"]/g, (char) => XML_ESCAPES[char]);
const hex = (color: string) => color.replace("#", "").toUpperCase();

function cellXml(value: string, row: number, column: number): string {
  const ref = `${columnName(column)}${row + 1}`;
  const style = row === 0 ? ' s="1"' : "";
  if (value === "") {
    return row === 0 ? `<c r="${ref}"${style}/>` : "";
  }
  if (isFormula(value)) {
    return `<c r="${ref}"${style}><f>${escapeXml(value.slice(1))}</f></c>`;
  }
  if (isNumber(value) && row > 0) {
    return `<c r="${ref}"${style}><v>${value.trim()}</v></c>`;
  }
  return `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function columnWidths(rows: readonly string[][]): string {
  const count = Math.max(0, ...rows.map((row) => row.length));
  const cols = Array.from({ length: count }, (_, column) => {
    const longest = Math.max(0, ...rows.map((row) => (isFormula(row[column] ?? "") ? 12 : (row[column] ?? "").length)));
    const width = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, longest + 2));
    return `<col min="${column + 1}" max="${column + 1}" width="${width}" customWidth="1"/>`;
  });
  return cols.length > 0 ? `<cols>${cols.join("")}</cols>` : "";
}

function sheetXml(sheet: Sheet): string {
  const rows = sheet.rows.map((cells, row) => `<row r="${row + 1}">${cells.map((value, column) => cellXml(value, row, column)).join("")}</row>`).join("");
  const frozen = sheet.rows.length > 1 ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${frozen}${columnWidths(sheet.rows)}<sheetData>${rows}</sheetData></worksheet>`;
}

function stylesXml(style: ArtifactStyle): string {
  const font = fontsOf(style).office.body;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="${font}"/></font><font><b/><sz val="11"/><name val="${font}"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${hex(style.surface)}"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FF${hex(style.accent)}"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}

type XlsxOptions = { style: ArtifactStyle };

/** The sheet content (CSV or JSON workbook) as an Excel file. */
export function toXlsx(content: string, { style }: XlsxOptions): Blob {
  const { sheets } = parseWorkbook(content);
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets>${sheets.map((sheet, index) => `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("")}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`;
  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join("")}<Relationship Id="rIdStyles" Type="${REL}/styles" Target="styles.xml"/></Relationships>`;

  const blob = createZip([
    { content: contentTypes, path: "[Content_Types].xml" },
    { content: rootRels, path: "_rels/.rels" },
    { content: workbook, path: "xl/workbook.xml" },
    { content: workbookRels, path: "xl/_rels/workbook.xml.rels" },
    { content: stylesXml(style), path: "xl/styles.xml" },
    ...sheets.map((sheet, index) => ({ content: sheetXml(sheet), path: `xl/worksheets/sheet${index + 1}.xml` })),
  ]);
  return new Blob([blob], { type: XLSX_MIME });
}
