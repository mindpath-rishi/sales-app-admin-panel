"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import type { SalesmenResponse } from "@/features/orders/services/order.service";

export type CreateUserPayload = {
  userLoginId: string;
  password: string;
  channel: string;
  externalId: string;
  country: string;
  province: string;
  name: string;
  userType: string;
  lastUpdatedAt: number;
  [key: string]: unknown;
};

export type CreateUserResponse = {
  status?: number;
  message?: string;
  body?: unknown;
};

export function createUser(payload: CreateUserPayload) {
  return apiService.post<CreateUserResponse>(ENDPOINTS.user.createUser, payload);
}

export type UpdateUserStatusPayload = {
  externalId: string;
  userLoginId: string;
  userType: string;
  isActive: boolean;
};

export type UpdateUserStatusResponse = {
  status?: number;
  message?: string;
  body?: unknown;
};

export function updateUserStatus(payload: UpdateUserStatusPayload) {
  return apiService.put<UpdateUserStatusResponse>(ENDPOINTS.user.updateUserStatus, payload);
}

/** Dashboard parity: `requestType=dashboard` for SM-associated salesman list. */
export function getAssociatedSalesmen(externalId: string) {
  const searchParams = new URLSearchParams();
  searchParams.set("externalId", externalId);
  searchParams.set("requestType", "dashboard");
  return apiService.get<SalesmenResponse>(
    `${ENDPOINTS.user.associatedSalesmen}?${searchParams.toString()}`,
  );
}

