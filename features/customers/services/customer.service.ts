"use client";

import type { WorkBook } from "xlsx";
import { axiosInstance } from "@/core/lib/api/axios";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type CustomerListItem = {
  _id: string;
  externalId?: string;
  name: string;
  province?: string;
  userLoginId?: string;
  [key: string]: unknown;
};

export type ProvinceItem = {
  _id?: string;
  name?: string;
  province?: string;
  [key: string]: unknown;
};

export type CustomerListParams = {
  skip: number;
  limit: number;
  requestType: string;
  search?: string;
  province?: string;
  externalId?: string;
};

/** Params for `/user/list/associated/customer` (SM / sales manager mapped customers). */
export type AssociatedCustomerListParams = {
  skip: number;
  limit: number;
  externalId: string;
  searchKeyword?: string;
  province?: string;
};

export type CustomerListResponseBodyItem = {
  data: CustomerListItem[];
  totalCounts: number[];
};

export type CustomerListResponse = {
  status?: number;
  body: CustomerListResponseBodyItem[];
};

export type ProvincesRawBody =
  | ProvinceItem[]
  | ProvinceItem
  | {
      _id?: string;
      provinces?: string[];
    };

export type ProvincesResponse = {
  status?: number;
  body: ProvincesRawBody;
};

export type CreateCustomerResponse = {
  status?: number;
  message?: string;
  body?: unknown;
};

export type CreateCustomerPayload = {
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

export function getCustomerList(params: CustomerListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("requestType", params.requestType);
  if (params.search) searchParams.set("search", params.search);
  if (params.province) searchParams.set("province", params.province);
  if (params.externalId) searchParams.set("externalId", params.externalId);

  return apiService.get<CustomerListResponse>(
    `${ENDPOINTS.user.listCustomer}?${searchParams.toString()}`
  );
}

export function getAssociatedCustomerList(params: AssociatedCustomerListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("externalId", params.externalId);
  if (params.searchKeyword) searchParams.set("searchKeyword", params.searchKeyword);
  if (params.province) searchParams.set("province", params.province);

  return apiService.get<CustomerListResponse>(
    `${ENDPOINTS.user.listAssociatedCustomer}?${searchParams.toString()}`
  );
}

export function getProvinces() {
  return apiService.get<ProvincesResponse>(ENDPOINTS.user.provinces);
}

export type ExportCustomerSalesResponse = {
  status: number;
  message?: string;
  body?: WorkBook;
};

export function exportCustomerSales(params: { search?: string; province: string }) {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set("search", params.search);
  searchParams.set("province", params.province);
  return apiService.get<ExportCustomerSalesResponse>(
    `${ENDPOINTS.user.exportCustomer}?${searchParams.toString()}`
  );
}

export async function exportCustomerL3mStatus(): Promise<ArrayBuffer> {
  const res = await axiosInstance.get<ArrayBuffer>(ENDPOINTS.user.exportCustomerL3mStatus, {
    responseType: "arraybuffer",
  });
  return res.data;
}

export function createCustomer(payload: CreateCustomerPayload) {
  return apiService.post<CreateCustomerResponse>(ENDPOINTS.user.createUser, payload);
}

export type CustomerDashboardItem = {
  _id: string;
  userType: string;
  customerCode: string;
  parentId: string;
  currentOutStanding: string | number;
  thirtyDaysOutStanding: number;
  tkPoints: number;
  tkCurrency: number;
  creditLimit: string | number;
  targetTotal: number;
  ftdTotal: number;
  achieveTotal: number;
  lastUpdatedAt: number;
  [key: string]: unknown;
};

export type CustomerDashboardResponse = {
  status: number;
  body: CustomerDashboardItem[];
};

export type ParentCategory = {
  _id: string;
  name?: string;
  [key: string]: unknown;
};

export type ParentCategoryResponse = {
  status?: number;
  body: ParentCategory[];
};

export function getCustomerDashboard(externalId: string) {
  return apiService.get<CustomerDashboardResponse>(ENDPOINTS.user.getDashboard(externalId));
}

export function getParentCategories() {
  return apiService.get<ParentCategoryResponse>(ENDPOINTS.category.listParent);
}

export function updateCustomer(
  payload: Partial<CreateCustomerPayload> & { externalId: string; userId?: string }
) {
  return apiService.post<CreateCustomerResponse>(ENDPOINTS.user.updateUser, payload);
}

export function resetCustomerPassword(userId: string) {
  return apiService.post<CreateCustomerResponse>(ENDPOINTS.user.resetPassword(userId));
}

export function deleteCustomer(userId: string) {
  return apiService.delete<CreateCustomerResponse>(ENDPOINTS.user.deleteUser(userId));
}

export async function updateCustomerStatusByExcel(file: File) {
  const formData = new FormData();
  formData.append("3MActive", file);
  const res = await axiosInstance.patch<{ message?: string }>(
    ENDPOINTS.user.updateCustomerStatusByExcel,
    formData,
    { headers: { "Content-Type": false } },
  );
  return res.data;
}
