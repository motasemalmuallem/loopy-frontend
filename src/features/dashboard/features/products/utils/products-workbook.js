import { strToU8, zipSync } from "fflate";

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const spreadsheet = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const relationships =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageRelationships =
  "http://schemas.openxmlformats.org/package/2006/relationships";
const mime =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function parseCsv(csv) {
  const source = csv.replace(/^\uFEFF/, "");
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\r|\n|$)/y;
  const rows = [];
  let row = [];
  while (field.lastIndex < source.length) {
    const match = field.exec(source);
    if (!match) throw new Error("Invalid product export CSV");
    const [, quoted, plain, separator] = match;
    row.push(quoted?.replaceAll('""', '"') ?? plain);
    if (separator !== ",") {
      rows.push(row);
      row = [];
    }
  }
  if (row.length) rows.push([...row, ""]);
  if (!rows[0]?.some(Boolean))
    throw new Error("Missing product export headers");
  return rows;
}

function xmlText(value) {
  return value
    // XML 1.0 excludes these characters, even when escaped.
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/gu, "\uFFFD")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function columnName(index) {
  let name = "";
  for (
    let column = index + 1;
    column > 0;
    column = Math.floor((column - 1) / 26)
  ) {
    name = String.fromCharCode(65 + ((column - 1) % 26)) + name;
  }
  return name;
}

export async function productsWorkbook(csvBlob) {
  const rows = parseCsv(await csvBlob.text());
  if (rows.length > 1048576)
    throw new Error("Product export exceeds the Excel row limit");
  // Keep CSV values as literal text to preserve IDs and exact point amounts.
  const sheetRows = rows.map((row, index) => {
    const number = index + 1;
    const cells = row.map(
      (value, column) =>
        `<c r="${columnName(column)}${number}" t="inlineStr"><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`,
    );
    return `<row r="${number}">${cells.join("")}</row>`;
  });
  const files = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    </Types>`,
    "_rels/.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${relationships}/officeDocument" Target="xl/workbook.xml"/>
    </Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${spreadsheet}" xmlns:r="${relationships}">
      <bookViews><workbookView/></bookViews>
      <sheets><sheet name="المنتجات" sheetId="1" r:id="rId1"/></sheets>
    </workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${relationships}/worksheet" Target="worksheets/sheet1.xml"/>
    </Relationships>`,
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${spreadsheet}">
      <sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews>
      <cols><col min="1" max="${rows[0].length}" width="22" customWidth="1"/></cols>
      <sheetData>${sheetRows.join("")}</sheetData>
    </worksheet>`,
  };
  const entries = Object.fromEntries(
    Object.entries(files).map(([name, content]) => [
      name,
      strToU8(xml + content),
    ]),
  );
  return new Blob([zipSync(entries)], { type: mime });
}
