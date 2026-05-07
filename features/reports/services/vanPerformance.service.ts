import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

/** `vanFilter` values must match Angular and the parent van performance aggregation API. */
export type VanPerformanceFilter =
  | "FTD BILLED"
  | "FTD NON BILLED"
  | "MTD NON BILLED"
  | "DECLINING VAN";

export type VanPerformanceItem = {
  vanCode: string;
  vanName: string;
  ftdTonnage: number;
  mtdTonnage: number;
  lmtdTonnage: number;
  lymtdTonnage?: number;
  percentage?: number | string;
  lastUpdatedAt?: number | string;
  [key: string]: unknown;
};

/** Aggregated totals from API facet (`grandTotal[0]`). */
export type VanPerformanceGrandTotal = {
  ftdTonnage: number;
  mtdTonnage: number;
  lmtdTonnage: number;
  lymtdTonnage: number;
  percentage?: number;
  [key: string]: unknown;
};

export type VanPerformanceQuery = {
  skip: string;
  limit: string;
  categoryName: string;
  searchKey?: string;
  vanFilter?: VanPerformanceFilter;
  externalId?: string;
  responseType?: "EXCEL";
};

type ParentVanJsonResponse = {
  status?: number;
  message?: string;
  body?: Array<{
    data?: VanPerformanceItem[];
    count?: Array<{ TotalCounts?: number }>;
    grandTotal?: VanPerformanceGrandTotal[];
  }>;
};

export type ParentVanResult = {
  rows: VanPerformanceItem[];
  total: number;
  lastUpdatedAt?: number | string;
  grandTotal: VanPerformanceGrandTotal | null;
};

export async function fetchParentVanPerformance(
  query: VanPerformanceQuery,
): Promise<ParentVanResult> {
  const res = await apiService.get<ParentVanJsonResponse>(ENDPOINTS.user.parentVanPerformance, {
    params: query,
  });

  const first = res?.body?.[0];
  const rows = first?.data ?? [];
  const total = first?.count?.[0]?.TotalCounts ?? 0;
  const lastUpdatedAt = rows?.[0]?.lastUpdatedAt;
  const grandTotal = first?.grandTotal?.[0] ?? null;

  return { rows, total, lastUpdatedAt, grandTotal };
}

export async function fetchParentVanPerformanceExcel(
  query: VanPerformanceQuery,
): Promise<ArrayBuffer> {
  const res = await apiService.get<ArrayBuffer>(ENDPOINTS.user.parentVanPerformance, {
    params: query,
    responseType: "arraybuffer",
  });
  return res;
}

export type ChildVanQuery = {
  categoryName: string;
  parentId: string; // vanCode
  externalId?: string;
};

type ChildVanJsonResponse = {
  status?: number;
  message?: string;
  body?: VanPerformanceItem[];
};

export async function fetchChildVanPerformance(
  query: ChildVanQuery,
): Promise<VanPerformanceItem[]> {
  const res = await apiService.get<ChildVanJsonResponse>(ENDPOINTS.user.childVanPerformance, {
    params: query,
  });
  return res?.body ?? [];
}
