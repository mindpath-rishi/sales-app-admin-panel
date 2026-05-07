"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import type { CreateFeedPayload, FeedsListParams, FeedsListResponse } from "@/features/feeds/types/feeds.types";

export function getFeeds(params: FeedsListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  return apiService.get<FeedsListResponse>(`${ENDPOINTS.user.getFeeds}?${searchParams.toString()}`);
}

export function createFeed(payload: CreateFeedPayload) {
  return apiService.post(ENDPOINTS.user.addFeeds, payload);
}
