"use client";

import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";
import { apiService } from "@/core/services/api.service";

export type FocusedPackItem = {
  _id: string;
  productName: string;
  channelType: string;
  ftdBilledOutlet?: number;
  ftdCase?: number;
  mtdBilledOutlet?: number;
  mtdCase?: number;
  lmtdCase?: number;
  mtdTonnage?: number;
  /** Ratio 0–1 as string from API (`toFixed(2)`). */
  percentage?: string | number;
  lastUpdatedAt?: number | string;
  [key: string]: unknown;
};

export type FocusedPackGrandTotal = {
  ftdBilledOutlet?: number;
  ftdCase?: number;
  mtdBilledOutlet?: number;
  mtdCase?: number;
  lmtdCase?: number;
  mtdTonnage?: number;
  /** Already 0–100 (integer) from aggregation. */
  percentage?: number;
  [key: string]: unknown;
};

export type FocusedPackQuery = {
  skip: string;
  limit: string;
  channelType: string;
  isFocusedPack: string;
  searchKey?: string;
  category?: string;
  province?: string;
  responseType?: "EXCEL";
  /** Single code or repeated query keys for non-admin “All SM”. */
  execCode?: string | string[];
};

type FocusedPackApiEnvelope = {
  status?: number;
  message?: string;
  body?: Array<{
    data?: FocusedPackItem[];
    grandTotal?: FocusedPackGrandTotal[];
    count?: Array<{ TotalCounts?: number }>;
  }>;
};

export type FocusedPackResult = {
  rows: FocusedPackItem[];
  grandTotal: FocusedPackGrandTotal | undefined;
  total: number;
  lastUpdatedAt?: number | string;
};

/** Builds query string; repeats `execCode` for arrays (Express `req.query` array). */
export function buildFocusedPackQueryString(q: FocusedPackQuery): string {
  const sp = new URLSearchParams();
  sp.set("skip", q.skip);
  sp.set("limit", q.limit);
  sp.set("channelType", q.channelType);
  sp.set("isFocusedPack", q.isFocusedPack);
  if (q.searchKey) sp.set("searchKey", q.searchKey);
  if (q.category) sp.set("category", q.category);
  if (q.province) sp.set("province", q.province);
  if (q.responseType) sp.set("responseType", q.responseType);
  if (q.execCode !== undefined && q.execCode !== null) {
    if (Array.isArray(q.execCode)) {
      q.execCode.forEach((c) => {
        if (c !== undefined && c !== "") sp.append("execCode", c);
      });
    } else if (q.execCode !== "") {
      sp.set("execCode", q.execCode);
    }
  }
  return sp.toString();
}

/**
 * Dashboard / Ionic parity for `execCode`:
 * - ADMINHO + All SM → omit `execCode`
 * - ADMINHO + one SM → single `execCode`
 * - Non-admin + All SM → all associated `externalId`s
 * - Non-admin + one SM → single `execCode`
 */
export function resolveFocusedPackExecCode(params: {
  isAdminHo: boolean;
  selectedSm: "all" | "one";
  singleExecCode?: string;
  associatedExternalIds: string[];
}): string | string[] | undefined {
  if (params.isAdminHo) {
    if (params.selectedSm === "all") return undefined;
    return params.singleExecCode;
  }
  if (params.selectedSm === "all") {
    return params.associatedExternalIds.length ? params.associatedExternalIds : undefined;
  }
  return params.singleExecCode;
}

export async function fetchFocusedPackReportJson(
  query: FocusedPackQuery,
): Promise<FocusedPackResult> {
  const qs = buildFocusedPackQueryString(query);
  const res = await apiService.get<FocusedPackApiEnvelope>(
    `${ENDPOINTS.product.getFocusedPackReport}?${qs}`,
  );
  const first = res?.body?.[0];
  const rows = first?.data ?? [];
  const grandTotal = first?.grandTotal?.[0];
  const total = first?.count?.[0]?.TotalCounts ?? 0;
  const lastUpdatedAt = rows[0]?.lastUpdatedAt;
  return { rows, grandTotal, total, lastUpdatedAt };
}

export async function fetchFocusedPackReportExcel(query: FocusedPackQuery): Promise<ArrayBuffer> {
  const qs = buildFocusedPackQueryString({ ...query, responseType: "EXCEL" });
  const res = await axiosInstance.get<ArrayBuffer>(
    `${ENDPOINTS.product.getFocusedPackReport}?${qs}`,
    { responseType: "arraybuffer" },
  );
  return res.data;
}
