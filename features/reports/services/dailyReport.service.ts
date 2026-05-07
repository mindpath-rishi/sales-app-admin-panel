"use client";

import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type DailyReportRow = {
  createdAt?: string;
  name?: string;
  channel?: string;
  marketName?: string;
  objective?: string;
  totalCall?: string | number;
  orderReceived?: string | number;
  collectionFTD?: string | number;
  competitionInfo?: string;
  observation?: string;
  ftd?: string | number;
  mtd?: string | number;
  totalOutstanding?: string | number;
  outstandingGraterThanTwentyOneDays?: string | number;
  [key: string]: unknown;
};

export type DailyReportQuery = {
  skip: number;
  limit: number;
  startDate: string;
  endDate: string;
  responseType: "JSON" | "EXCEL";
  externalId?: string;
  channel?: string;
};

type DailyReportJsonResponse = {
  status?: number;
  body?: Array<{
    data?: DailyReportRow[];
    totalCounts?: number[];
  }>;
};

function buildParams(query: DailyReportQuery): Record<string, string | number> {
  const p: Record<string, string | number> = {
    skip: query.skip,
    limit: query.limit,
    startDate: query.startDate,
    endDate: query.endDate,
    responseType: query.responseType,
  };
  if (query.externalId) p.externalId = query.externalId;
  if (query.channel) p.channel = query.channel;
  return p;
}

export async function fetchDailyReportJson(
  query: DailyReportQuery,
): Promise<{ rows: DailyReportRow[]; total: number }> {
  const res = await apiService.get<DailyReportJsonResponse>(ENDPOINTS.user.dailyReportFetch, {
    params: buildParams({ ...query, responseType: "JSON" }),
  });
  const first = res?.body?.[0];
  return {
    rows: first?.data ?? [],
    total: first?.totalCounts?.[0] ?? 0,
  };
}

export async function fetchDailyReportExcel(query: Omit<DailyReportQuery, "responseType">): Promise<ArrayBuffer> {
  return apiService.get<ArrayBuffer>(ENDPOINTS.user.dailyReportFetch, {
    params: buildParams({ ...query, responseType: "EXCEL" }),
    responseType: "arraybuffer",
  });
}
