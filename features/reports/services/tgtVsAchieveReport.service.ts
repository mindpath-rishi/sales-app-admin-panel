"use client";

import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";
import { apiService } from "@/core/services/api.service";

export type TgtVsAchieveRow = {
  category: string;
  budget?: number;
  mtd?: number;
  achievePercentage?: number;
  ftd?: number;
  lymtd?: number;
  growthPercentage?: number;
  closing?: number;
  lastUpdatedAt?: number | string;
  totalWorkingDays?: number;
  daysElapsed?: number;
  salesmanName?: string;
  [key: string]: unknown;
};

export type TgtVsAchieveOutletRow = {
  customerName?: string;
  totalQuantity?: number;
  [key: string]: unknown;
};

export type TgtVsAchieveMainQuery = {
  salesmanCode: string | string[];
  reportType?: string;
  category?: string;
  subCategory?: string;
  responseType?: "EXCEL";
};

type ApiEnvelope<T> = {
  status?: number;
  message?: string;
  body?: T;
};

/** Build query string; repeat `salesmanCode` when an array (Express array query). */
export function buildTargetVsAchieveQueryString(q: TgtVsAchieveMainQuery): string {
  const sp = new URLSearchParams();
  const codes = Array.isArray(q.salesmanCode) ? q.salesmanCode : [q.salesmanCode];
  codes.forEach((c) => sp.append("salesmanCode", String(c)));
  if (q.reportType) sp.set("reportType", q.reportType);
  if (q.category) sp.set("category", q.category);
  if (q.subCategory) sp.set("subCategory", q.subCategory);
  if (q.responseType) sp.set("responseType", q.responseType);
  return sp.toString();
}

/**
 * Main report `salesmanCode`: ADMINHO + All → `'all'`; non-admin + All → all associated ids;
 * specific SM → that `externalId`.
 */
export function resolveTargetVsAchieveSalesmanCode(params: {
  isAdminHo: boolean;
  selection: "all" | "one";
  singleExternalId?: string;
  associatedExternalIds: string[];
}): string | string[] {
  if (params.selection === "all") {
    if (params.isAdminHo) return "all";
    return params.associatedExternalIds.length ? params.associatedExternalIds : "all";
  }
  return params.singleExternalId ?? "all";
}

export type TgtVsAchieveJsonResult = {
  rows: TgtVsAchieveRow[];
  lastUpdatedAt?: number | string;
  totalWorkingDays: number;
  daysElapsed: number;
};

export async function fetchTargetVsAchieveJson(
  query: TgtVsAchieveMainQuery,
): Promise<TgtVsAchieveJsonResult> {
  const qs = buildTargetVsAchieveQueryString(query);
  const res = await apiService.get<ApiEnvelope<TgtVsAchieveRow[]>>(
    `${ENDPOINTS.user.targetVsAchieveReport}?${qs}`,
  );
  const rows = res?.body ?? [];
  const lastUpdatedAt = rows[0]?.lastUpdatedAt;
  const grand = rows.find((r) => r.category === "Grand Total");
  return {
    rows,
    lastUpdatedAt,
    totalWorkingDays: Number(grand?.totalWorkingDays ?? 0),
    daysElapsed: Number(grand?.daysElapsed ?? 0),
  };
}

export async function fetchTargetVsAchieveExcel(query: TgtVsAchieveMainQuery): Promise<ArrayBuffer> {
  const qs = buildTargetVsAchieveQueryString({ ...query, responseType: "EXCEL" });
  const res = await axiosInstance.get<ArrayBuffer>(
    `${ENDPOINTS.user.targetVsAchieveReport}?${qs}`,
    { responseType: "arraybuffer" },
  );
  return res.data;
}

export async function fetchTargetVsAchieveAdminPdfJson(): Promise<TgtVsAchieveRow[]> {
  const res = await apiService.get<ApiEnvelope<TgtVsAchieveRow[]>>(
    ENDPOINTS.user.targetVsAchieveAdminPdf,
  );
  return res?.body ?? [];
}

export async function fetchTargetVsAchieveSmPdfJson(salesmanCode: string): Promise<TgtVsAchieveOutletRow[]> {
  const sp = new URLSearchParams();
  sp.set("salesmanCode", salesmanCode);
  const res = await apiService.get<ApiEnvelope<TgtVsAchieveOutletRow[]>>(
    `${ENDPOINTS.user.targetVsAchieveSmPdf}?${sp.toString()}`,
  );
  return res?.body ?? [];
}
