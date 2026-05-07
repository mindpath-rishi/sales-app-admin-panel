import * as XLSX from "xlsx";
import type { FocusedPackImportRow } from "@/features/product/types/product.types";

export function downloadFocusedPackReportFormat(rows: FocusedPackImportRow[]) {
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(rows);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  ws["!cols"] = [{ wch: 12 }, { wch: 50 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, "focused-pack-report-format.xlsx");
}
