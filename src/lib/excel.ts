import * as XLSX from "xlsx";

// ---------------------------------------------------------------------------
// Excel export helpers. Takes an array of flat "row" objects whose keys are the
// Japanese column headers, and returns an .xlsx file as a Node Buffer that an
// API route can stream to the browser.
// ---------------------------------------------------------------------------

export type ExcelRow = Record<string, string | number>;

export function buildWorkbook(
  sheetName: string,
  rows: ExcelRow[],
): Buffer {
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Auto-size columns based on the longest value/header in each column.
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  worksheet["!cols"] = headers.map((h) => {
    const maxLen = rows.reduce((max, r) => {
      const v = r[h];
      const len = v == null ? 0 : String(v).length;
      return Math.max(max, len);
    }, h.length);
    // Japanese characters are wider; add a little padding.
    return { wch: Math.min(60, maxLen + 4) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

/** Filename-safe timestamp like 20260715_1530 (uses provided Date for testability). */
export function stamp(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}` +
    `_${p(date.getHours())}${p(date.getMinutes())}`
  );
}
