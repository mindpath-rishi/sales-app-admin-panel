"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import type { RawSmRankingRow } from "@/features/sm-rankings/types/sm-rankings.types";

export type SmRankingApiResponse = {
  status?: number;
  body?: RawSmRankingRow[];
};

export function getSmRanking(params: { externalId: string; userType: string }) {
  const searchParams = new URLSearchParams();
  searchParams.set("externalId", params.externalId);
  searchParams.set("userType", params.userType);
  return apiService.get<SmRankingApiResponse>(
    `${ENDPOINTS.user.smRanking}?${searchParams.toString()}`,
  );
}
