"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";

export type ParentCategoryItem = {
  _id: string;
  name: string;
  lastUpdatedAt: number | string;
  parentCategoryId: string;
  type: "parent";
  createdBy?: { name?: string; externalId?: string };
  [key: string]: unknown;
};

export type ChildCategoryItem = {
  _id: string;
  name: string;
  lastUpdatedAt: number | string;
  parentCategoryId: string;
  type: "child";
  createdBy?: { name?: string; externalId?: string };
  [key: string]: unknown;
};

export type CategoryListParams = {
  skip: number;
  limit: number;
  /** Omit for child list when matching Angular `fetchChildCategory` (no `requestType` query). */
  requestType?: string;
  search?: string;
  /** Matches Angular `fetchParentCategory` / `fetchChildCategory` 4th param. */
  isCapturingFlow?: string;
};

type CategoryListResponseBodyItem<T> = {
  data: T[];
  totalCounts: number[];
};

type CategoryListResponse<T> = {
  status?: number;
  body: CategoryListResponseBodyItem<T>[];
};

/** Normalize `GET .../category/...` list body: flat documents vs `{ data: T[] }` wrapper. */
export function normalizeCategoryListBody<T extends { _id?: string }>(body: unknown): T[] {
  if (!Array.isArray(body) || body.length === 0) return [];
  const first = body[0] as Record<string, unknown> | undefined;
  if (!first || typeof first !== "object") return [];
  if (Array.isArray(first.data)) return first.data as T[];
  if (typeof first._id === "string") return body as T[];
  return [];
}

export function getCurrentTimestamp(): string {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const year = now.getFullYear();
  const hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
}

export function getParentCategoryList(params: CategoryListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  if (params.requestType != null && params.requestType !== "") {
    searchParams.set("requestType", params.requestType);
  }
  if (params.search) searchParams.set("search", params.search);
  if (params.isCapturingFlow != null && params.isCapturingFlow !== "") {
    searchParams.set("isCapturingFlow", params.isCapturingFlow);
  }

  return apiService.get<CategoryListResponse<ParentCategoryItem>>(
    `${ENDPOINTS.category.listParent}?${searchParams.toString()}`
  );
}

export function getChildCategoryList(parentId: string, params: CategoryListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  if (params.requestType != null && params.requestType !== "") {
    searchParams.set("requestType", params.requestType);
  }
  if (params.search) searchParams.set("search", params.search);
  if (params.isCapturingFlow != null && params.isCapturingFlow !== "") {
    searchParams.set("isCapturingFlow", params.isCapturingFlow);
  }

  return apiService.get<CategoryListResponse<ChildCategoryItem>>(
    `${ENDPOINTS.category.listChild(parentId)}?${searchParams.toString()}`
  );
}

export type CreateCategoryPayload = {
  type: "parent" | "child";
  name: string;
  parentCategoryId: string;
  lastUpdatedAt: string;
};

export function createCategory(data: CreateCategoryPayload) {
  return apiService.post(ENDPOINTS.category.create, data);
}

export type UpdateCategoryPayload = {
  name: string;
  lastUpdatedAt: string;
};

export function updateCategory(data: UpdateCategoryPayload, categoryId: string) {
  return apiService.post(ENDPOINTS.category.update(categoryId), data);
}

export function deleteCategory(categoryId: string) {
  return apiService.delete(ENDPOINTS.category.delete(categoryId));
}

export async function uploadCategoryExcel(file: File) {
  const formData = new FormData();
  formData.append("categorylist", file);
  const res = await axiosInstance.post<{ message?: string }>(
    ENDPOINTS.category.uploadByExcel,
    formData,
    { headers: { "Content-Type": false } },
  );
  return res.data;
}
