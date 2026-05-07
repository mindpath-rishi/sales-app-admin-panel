import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

/** Matches Angular / `getCustomerPerformanceDataWithFilter` — no DECLININGOUTLET. */
export type CustomerPerformanceCustFilter =
  | "FTDOUTLET"
  | "MTDOUTLET"
  | "NONBILLEDOUTLET"
  | "TOPTENOUTLET";

export type CustomerPerformanceItem = {
  customerCode: string;
  customerName: string;
  lastUpdatedAt?: number | string;

  // normalized (picked from item[categoryName])
  ftd?: number;
  mtd?: number;
  lmtd?: number;
  lymtd?: number;
  percentage?: number;

  ftdTonnage?: number;
  mtdTonnage?: number;
  lmtdTonnage?: number;
  lymtdTonnage?: number;
  percentageTonnage?: number;

  // raw server fields
  [key: string]: unknown;
};

export type CustomerPerformanceGrandTotal = {
  ftd?: number;
  mtd?: number;
  lmtd?: number;
  lymtd?: number;
  percentage?: number;
  ftdTonnage?: number;
  mtdTonnage?: number;
  lmtdTonnage?: number;
  lymtdTonnage?: number;
  percentageTonnage?: number;
  [key: string]: unknown;
};

export type CustomerPerformanceQuery = {
  skip: string;
  limit: string;
  categoryName: string;
  searchKey?: string;
  custPerFilter?: CustomerPerformanceCustFilter;
  externalId?: string;
  responseType?: "EXCEL";
};

type CustomerPerfBlock = {
  data?: CustomerPerformanceItem[];
  totalCounts?: number[];
  grandTotal?: CustomerPerformanceGrandTotal[];
};

type CustomerPerfResponse = {
  status?: number;
  message?: string;
  body?: {
    data?: CustomerPerfBlock[];
  };
};

export type CustomerPerformanceResult = {
  rows: CustomerPerformanceItem[];
  total: number;
  lastUpdatedAt?: number | string;
  grandTotal: CustomerPerformanceGrandTotal | null;
};

function toNumber(val: unknown): number {
  if (typeof val === "number") return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

export async function fetchCustomerPerformanceJson(
  query: CustomerPerformanceQuery,
): Promise<CustomerPerformanceResult> {
  const res = await apiService.get<CustomerPerfResponse>(ENDPOINTS.user.customerPerformance, {
    params: query,
  });

  const block = res?.body?.data?.[0];
  const rawRows = block?.data ?? [];
  const total = block?.totalCounts?.[0] ?? 0;
  const grandTotal = block?.grandTotal?.[0] ?? null;

  const categoryName = query.categoryName;
  const rows = rawRows.map((item) => {
    const cat = (item as Record<string, unknown>)?.[categoryName] as Record<string, unknown> | undefined;
    const c = cat ?? {};
    return {
      ...item,
      ftd: toNumber(c.ftd),
      mtd: toNumber(c.mtd),
      lmtd: toNumber(c.lmtd),
      lymtd: toNumber(c.lymtd),
      percentage: toNumber(c.percentage),
      ftdTonnage: toNumber(c.ftdTonnage),
      mtdTonnage: toNumber(c.mtdTonnage),
      lmtdTonnage: toNumber(c.lmtdTonnage),
      lymtdTonnage: toNumber(c.lymtdTonnage),
      percentageTonnage: toNumber(c.percentageTonnage),
    } as CustomerPerformanceItem;
  });

  const lastUpdatedAt = rows?.[0]?.lastUpdatedAt;
  return { rows, total, lastUpdatedAt, grandTotal };
}

export async function fetchCustomerPerformanceExcel(
  query: CustomerPerformanceQuery,
): Promise<ArrayBuffer> {
  const res = await apiService.get<ArrayBuffer>(ENDPOINTS.user.customerPerformance, {
    params: query,
    responseType: "arraybuffer",
  });
  return res;
}
