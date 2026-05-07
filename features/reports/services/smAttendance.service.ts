import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";
import * as XLSX from "xlsx";

export type SmAttendanceSalesman = {
  externalId: string;
  name: string;
  [key: string]: unknown;
};

type SmSalesmenResponse =
  | {
      status?: number;
      body?: SmAttendanceSalesman[];
    }
  | SmAttendanceSalesman[];

export async function fetchSalesmenWithPag(): Promise<SmAttendanceSalesman[]> {
  const res = await apiService.get<SmSalesmenResponse>(ENDPOINTS.user.salesmen);
  if (Array.isArray(res)) return res;
  return res.body ?? [];
}

export type SmAttendanceRecord = Record<string, unknown>;

type AttendanceResponse = {
  status?: number;
  body?: SmAttendanceRecord[];
} | SmAttendanceRecord[];

export async function fetchSmAttendance(
  smCodes: string[],
  month: string,
): Promise<SmAttendanceRecord[]> {
  // Match Angular behavior: a single GET with query params `{ smCodes, month }`.
  // Angular expects JSON response containing `{ body: [...] }`.
  const res = await apiService.get<AttendanceResponse>(ENDPOINTS.user.downloadSmAttendance, {
    params: { smCodes, month },
  });
  return Array.isArray(res) ? res : res.body ?? [];
}

export function exportSmAttendanceToExcel(
  records: SmAttendanceRecord[],
  filenameBase = "exported_sm_attendance_list",
) {
  if (!records.length) {
    return;
  }

  // Prefer Blob-based download over XLSX.writeFile for better reliability.
  const ws = XLSX.utils.json_to_sheet(records);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

  const xlsxBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  const blob = new Blob([xlsxBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const fileURL = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = fileURL;
  anchor.download = `${filenameBase}.xlsx`;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(fileURL);
}

