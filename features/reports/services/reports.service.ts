import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type ExecutiveListItem = {
  externalId: string;
  name: string;
};

export type ExecutiveListResponse = {
  status?: number;
  body?: ExecutiveListItem[];
} | ExecutiveListItem[];

export async function listAllExecutives(): Promise<ExecutiveListItem[]> {
  const res = await apiService.get<ExecutiveListResponse>(ENDPOINTS.user.listAllNonCustomer);
  if (Array.isArray(res)) return res;
  return res.body ?? [];
}

/** MCE list for milk collection filter (matches Angular `userType: ['MCE']`). */
export async function listMceExecutives(): Promise<ExecutiveListItem[]> {
  const res = await apiService.get<ExecutiveListResponse>(ENDPOINTS.user.listAllNonCustomer, {
    params: { userType: "MCE" },
  });
  if (Array.isArray(res)) return res;
  return res.body ?? [];
}

/** Matches Angular check-in / price-capturing executive list (`userType` repeated query params). */
export async function listExecutivesByUserTypes(userTypes: string[]): Promise<ExecutiveListItem[]> {
  const p = new URLSearchParams();
  for (const t of userTypes) p.append("userType", t);
  const url = `${ENDPOINTS.user.listAllNonCustomer}?${p.toString()}`;
  const res = await apiService.get<ExecutiveListResponse>(url);
  if (Array.isArray(res)) return res;
  return res.body ?? [];
}

export type CapturedDataQuery = {
  fromDate: string; // YYYY/MM/DD
  throughDate: string; // YYYY/MM/DD
  reportType: string; // price_capturing
  externalId?: string; // omit or 'all' => no filter
};

type CapturedDataEnvelope = {
  body?: unknown;
  data?: unknown;
};

export async function fetchCapturedData(query: CapturedDataQuery): Promise<unknown[]> {
  const params = new URLSearchParams();
  params.set("fromDate", query.fromDate);
  params.set("throughDate", query.throughDate);
  if (query.reportType && query.reportType !== "all") {
    params.set("reportType", query.reportType);
  }
  if (query.externalId && query.externalId !== "all") {
    params.set("externalId", query.externalId);
  }

  const url = `${ENDPOINTS.order.capturedData}?${params.toString()}`;
  const res = await apiService.get<unknown>(url);
  const envelope = (res ?? {}) as CapturedDataEnvelope;

  // Handle common response shapes:
  // [] | { body: [] } | { status, message, body: [] } | { body: { body: [] } }
  if (Array.isArray(res)) return res;
  if (Array.isArray(envelope.body)) return envelope.body;
  const nestedBody = (envelope.body ?? {}) as CapturedDataEnvelope;
  if (Array.isArray(nestedBody.body)) return nestedBody.body;
  if (Array.isArray(envelope.data)) return envelope.data;
  const nestedData = (envelope.data ?? {}) as CapturedDataEnvelope;
  if (Array.isArray(nestedData.body)) return nestedData.body;
  return [];
}

