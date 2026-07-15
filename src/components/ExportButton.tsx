"use client";

import { FileSpreadsheet } from "lucide-react";

// Triggers an Excel download from /api/export. When `ids` are passed the export
// is limited to those rows so the file matches the current on-screen filter.
export function ExportButton({
  type,
  ids,
  label = "Excel出力",
}: {
  type: "employees" | "advances" | "documents";
  ids?: string[];
  label?: string;
}) {
  function onClick() {
    const params = new URLSearchParams({ type });
    if (ids && ids.length > 0) params.set("ids", ids.join(","));
    // Navigating to the URL triggers the browser download (Content-Disposition).
    window.location.href = `/api/export?${params.toString()}`;
  }

  return (
    <button className="btn-secondary" onClick={onClick}>
      <FileSpreadsheet size={16} />
      {label}
    </button>
  );
}
