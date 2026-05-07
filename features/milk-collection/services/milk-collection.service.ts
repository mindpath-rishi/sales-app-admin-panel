import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";
import type { MilkCollectionApiRow, MilkCollectionRow } from "../types/milk-collection.types";
import { normalizeMilkCollectionRow } from "../utils/normalizeMilkCollectionRow";

type FetchEnvelope = {
  status?: number;
  body?: Array<{
    data: MilkCollectionApiRow[];
    totalCounts: { result: number };
  }>;
};

export type MilkCollectionFetchResult = {
  rows: MilkCollectionRow[];
  total: number;
};

export async function fetchMilkCollectionPoint(params: {
  mceCode?: string;
  skip: number;
  limit: number;
  fromDate: string;
  toDate: string;
  searchKey?: string;
}): Promise<MilkCollectionFetchResult> {
  const query: Record<string, string> = {
    fromDate: params.fromDate,
    toDate: params.toDate,
    skip: String(params.skip),
    limit: String(params.limit),
  };
  if (params.mceCode) query.mceCode = params.mceCode;
  if (params.searchKey) query.searchKey = params.searchKey;

  const res = await apiService.get<FetchEnvelope>(ENDPOINTS.user.fetchMilkCollectionPoint, {
    params: query,
  });

  const first = res?.body?.[0];
  if (!first?.data?.length) {
    return { rows: [], total: 0 };
  }

  return {
    rows: first.data.map((r) => normalizeMilkCollectionRow(r)),
    total: first.totalCounts?.result ?? first.data.length,
  };
}
