import type { WorkBook } from "xlsx";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";

export type CheckInReportQuery = {
  externalId: string;
  fromDate: string;
  toDate: string;
  requestFile: true;
};

type CheckInApiEnvelope = {
  status?: number;
  message?: string;
  body?: WorkBook;
};

function isWorkBook(value: unknown): value is WorkBook {
  if (!value || typeof value !== "object") return false;
  const wb = value as WorkBook;
  return Array.isArray(wb.SheetNames) && typeof wb.Sheets === "object";
}

/**
 * GET check-in data with requestFile=true returns a SheetJS workbook JSON in `body` (not binary).
 */
export async function fetchCheckInReportWorkbook(
  params: CheckInReportQuery,
): Promise<{ ok: true; workbook: WorkBook } | { ok: false; reason: "no_data" | "invalid" }> {
  const searchParams = new URLSearchParams();
  searchParams.set("externalId", params.externalId);
  searchParams.set("fromDate", params.fromDate);
  searchParams.set("toDate", params.toDate);
  searchParams.set("requestFile", "true");

  const url = `${ENDPOINTS.user.getCheckInData}?${searchParams.toString()}`;
  const res = await axiosInstance.get<CheckInApiEnvelope | string>(url);

  if (res.status === 204) {
    return { ok: false, reason: "no_data" };
  }

  const data = res.data;
  if (data == null || typeof data !== "object") {
    return { ok: false, reason: "no_data" };
  }

  const envelope = data as CheckInApiEnvelope;
  const body = envelope.body;
  if (!body || !isWorkBook(body)) {
    return { ok: false, reason: envelope.body === undefined ? "no_data" : "invalid" };
  }

  return { ok: true, workbook: body };
}
