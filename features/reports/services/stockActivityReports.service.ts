import type { WorkBook } from "xlsx";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";

type WorkbookEnvelope = {
  status?: number;
  message?: string;
  body?: WorkBook;
};

export type StockActivityDownloadResult =
  | { ok: true; workbook: WorkBook }
  | { ok: false; noData: true };

/**
 * GET /order/captured/stock — workbook JSON in `body` when requestFile is 'true'.
 * 204 when no data (Angular shows toast).
 */
export async function fetchCapturedStockReport(params: {
  externalId: string;
  fromDate: string;
  toDate: string;
}): Promise<StockActivityDownloadResult> {
  const res = await axiosInstance.get<WorkbookEnvelope>(ENDPOINTS.order.capturedStock, {
    params: {
      externalId: params.externalId,
      fromDate: params.fromDate,
      toDate: params.toDate,
      requestFile: "true",
    },
    validateStatus: (s) => s === 200 || s === 204,
  });

  if (res.status === 204) return { ok: false, noData: true };

  const envelope = res.data;
  const wb = envelope?.body;
  if (!wb || typeof wb !== "object") return { ok: false, noData: true };

  return { ok: true, workbook: wb as WorkBook };
}

/**
 * GET /user/activity/report/download — workbook JSON in `body`.
 * 204 when no data.
 */
export async function downloadActivityReport(params: {
  startDate: string;
  endDate: string;
}): Promise<StockActivityDownloadResult> {
  const res = await axiosInstance.get<WorkbookEnvelope>(ENDPOINTS.user.activityReportDownload, {
    params: {
      startDate: params.startDate,
      endDate: params.endDate,
    },
    validateStatus: (s) => s === 200 || s === 204,
  });

  if (res.status === 204) return { ok: false, noData: true };

  const envelope = res.data;
  const wb = envelope?.body;
  if (!wb || typeof wb !== "object") return { ok: false, noData: true };

  return { ok: true, workbook: wb as WorkBook };
}
