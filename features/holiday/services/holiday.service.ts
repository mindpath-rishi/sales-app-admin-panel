"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import type {
  AddHolidayPayload,
  HolidayListParams,
  HolidayListResponse,
  UpdateHolidayPayload,
} from "@/features/holiday/types/holiday.types";

export function getHolidays(params: HolidayListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("month", params.month);
  if (params.search) searchParams.set("search", params.search);

  return apiService.get<HolidayListResponse>(
    `${ENDPOINTS.user.getHolidays}?${searchParams.toString()}`,
  );
}

export function addHoliday(payload: AddHolidayPayload) {
  return apiService.post(ENDPOINTS.user.addHoliday, payload);
}

export function updateHoliday(payload: UpdateHolidayPayload) {
  return apiService.post(ENDPOINTS.user.updateHoliday, payload);
}

export function deleteHoliday(holidayId: string) {
  return apiService.delete(ENDPOINTS.user.deleteHoliday(holidayId));
}
