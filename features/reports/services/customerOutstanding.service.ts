import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";
import { axiosInstance } from "@/core/lib/api/axios";

export type OutstandingAccount = {
  name?: string;
  externalId?: string;
  outstanding?: number | string;
};

export type CustomerOutstandingItem = {
  createdAt?: number | string;
  accounts?: OutstandingAccount[];
  parentId?: string;
  externalId?: string;
  province?: string;
  type?: string;
  grandTotal?: number | string;
  verifiedBy?: { date?: number | string; name?: string };
  status?: string;
  isLiveDrive?: boolean;
  paymentDetails?: Array<{ amount?: number | string }>;
  _id?: string;
  realData?: { _id?: string };

  // UI-only fields
  isChecked?: boolean;
  amount?: number;
  [key: string]: unknown;
};

type CustomerOutstandingJsonResponse = {
  status?: number;
  message?: string;
  body?: Array<{
    data?: CustomerOutstandingItem[];
    totalCounts?: number[];
  }>;
};

export async function fetchCustomerOutstandingJson(query: Record<string, unknown>) {
  const res = await apiService.get<CustomerOutstandingJsonResponse>(ENDPOINTS.user.customerOutstandingReport, {
    params: query,
  });
  const first = res?.body?.[0];
  const rows = first?.data ?? [];
  const total = first?.totalCounts?.[0] ?? 0;
  return { rows, total };
}

export async function downloadCustomerOutstandingPdf(
  query: Record<string, unknown>,
): Promise<ArrayBuffer> {
  const res = await apiService.get<ArrayBuffer>(ENDPOINTS.user.customerOutstandingReport, {
    params: query,
    responseType: "arraybuffer",
  });
  return res;
}

export async function downloadCustomerOutstandingExcel(
  query: Record<string, unknown>,
): Promise<ArrayBuffer> {
  const res = await apiService.get<ArrayBuffer>(ENDPOINTS.user.customerOutstandingReport, {
    params: query,
    responseType: "arraybuffer",
  });
  return res;
}

export async function closeOutstandings(ids: string[], parentIds: string[]) {
  const res = await axiosInstance.patch(ENDPOINTS.scheduler.closeOutstanding, { ids, parentIds });
  return res.data;
}

