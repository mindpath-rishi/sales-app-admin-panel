import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";

/** Matches backend `userService.getSkuPerformanceDataWithFilter` skuName checks. */
export type SkuPerformanceSkuName = "FTD" | "MTD" | "NONBILLED" | "TOPTEN";

export type SkuPerformanceItem = {
  productCode: string;
  productName: string;
  ftd?: number;
  mtd?: number;
  lmtd?: number;
  lymtd?: number;
  ftdTonnage?: number;
  mtdTonnage?: number;
  lmtdTonnage?: number;
  lymtdTonnage?: number;
  percentage?: number;
  percentageTonnage?: number;
  lastUpdatedAt?: number | string;
  [key: string]: unknown;
};

export type SkuGrandTotal = {
  ftd?: number;
  mtd?: number;
  lmtd?: number;
  lymtd?: number;
  ftdTonnage?: number;
  mtdTonnage?: number;
  lmtdTonnage?: number;
  lymtdTonnage?: number;
  percentage?: number;
  percentageTonnage?: number;
  [key: string]: unknown;
};

/** Params aligned with Angular `prepareQuery` + `reports.service.fetchSkuPerformance`. */
export type SkuPerformanceQueryBase = {
  categoryName: string;
  skuName?: SkuPerformanceSkuName;
  searchQuery?: string;
  requestType: "dashboard";
  /** Omit for ADMINHO “All” (admin aggregate). */
  externalId?: string | string[];
  smName?: string;
  isTonnage: boolean;
  /** Omit skip/limit when true (Angular + server PDF). */
  pdfRequest?: boolean;
  responseType?: "EXCEL";
  skip?: string;
  limit?: string;
};

type SkuJsonResponse = {
  status?: number;
  message?: string;
  body?: Array<{
    data?: SkuPerformanceItem[];
    totalCounts?: number[];
    grandTotal?: SkuGrandTotal[];
  }>;
};

export type SkuPerformanceResult = {
  rows: SkuPerformanceItem[];
  total: number;
  lastUpdatedAt?: number | string;
  grandTotal?: SkuGrandTotal | null;
};

function appendSkuPerformanceParams(sp: URLSearchParams, q: SkuPerformanceQueryBase): void {
  if (!q.pdfRequest) {
    if (q.skip !== undefined) sp.set("skip", q.skip);
    if (q.limit !== undefined) sp.set("limit", q.limit);
  }
  sp.set("categoryName", q.categoryName);
  sp.set("requestType", q.requestType);
  sp.set("isTonnage", q.isTonnage ? "true" : "false");
  if (q.skuName) sp.set("skuName", q.skuName);
  if (q.searchQuery) sp.set("searchQuery", q.searchQuery);
  if (q.smName) sp.set("smName", q.smName);
  if (q.externalId !== undefined && q.externalId !== null) {
    if (Array.isArray(q.externalId)) {
      for (const id of q.externalId) {
        if (id) sp.append("externalId", id);
      }
    } else if (q.externalId) {
      sp.set("externalId", q.externalId);
    }
  }
  if (q.pdfRequest) sp.set("pdfRequest", "true");
  if (q.responseType) sp.set("responseType", q.responseType);
}

export function buildSkuPerformanceQueryString(q: SkuPerformanceQueryBase): string {
  const sp = new URLSearchParams();
  appendSkuPerformanceParams(sp, q);
  return sp.toString();
}

function parseSkuPerformanceEnvelope(raw: unknown): SkuPerformanceResult {
  const res = raw as SkuJsonResponse;
  const first = res?.body?.[0];
  const rows = first?.data ?? [];
  const total = first?.totalCounts?.[0] ?? 0;
  const lastUpdatedAt = rows?.[0]?.lastUpdatedAt;
  const gt = first?.grandTotal?.[0];
  return {
    rows,
    total,
    lastUpdatedAt,
    grandTotal: gt ?? null,
  };
}

export async function fetchSkuPerformanceJson(q: SkuPerformanceQueryBase): Promise<SkuPerformanceResult> {
  const qs = buildSkuPerformanceQueryString(q);
  const { data } = await axiosInstance.get<SkuJsonResponse>(
    `${ENDPOINTS.user.skuPerformance}?${qs}`,
  );
  return parseSkuPerformanceEnvelope(data);
}

export async function fetchSkuPerformanceExcel(q: Omit<SkuPerformanceQueryBase, "responseType" | "pdfRequest">): Promise<ArrayBuffer> {
  const qs = buildSkuPerformanceQueryString({ ...q, responseType: "EXCEL" });
  const { data } = await axiosInstance.get<ArrayBuffer>(
    `${ENDPOINTS.user.skuPerformance}?${qs}`,
    { responseType: "arraybuffer" },
  );
  return data;
}

export async function fetchSkuPerformancePdf(q: SkuPerformanceQueryBase): Promise<ArrayBuffer> {
  const params: SkuPerformanceQueryBase = {
    ...q,
    pdfRequest: true,
    skip: undefined,
    limit: undefined,
  };
  const qs = buildSkuPerformanceQueryString(params);
  const { data } = await axiosInstance.get<ArrayBuffer>(
    `${ENDPOINTS.user.skuPerformance}?${qs}`,
    { responseType: "arraybuffer" },
  );
  return data;
}
