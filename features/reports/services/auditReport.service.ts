import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type AuditReportQuery = {
  fromDate: string;
  toDate: string;
  smCode?: string;
  isInvoiceCorrect?: "YES" | "NO";
};

export async function fetchAuditReportExcel(params: AuditReportQuery): Promise<ArrayBuffer> {
  const searchParams = new URLSearchParams();
  searchParams.set("fromDate", params.fromDate);
  searchParams.set("toDate", params.toDate);
  if (params.smCode) searchParams.set("smCode", params.smCode);
  if (params.isInvoiceCorrect) searchParams.set("isInvoiceCorrect", params.isInvoiceCorrect);

  return apiService.get<ArrayBuffer>(
    `${ENDPOINTS.audit.report}?${searchParams.toString()}`,
    { responseType: "arraybuffer" },
  );
}
