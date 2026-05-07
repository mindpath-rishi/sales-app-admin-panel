"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";
import type {
  CreateProductPayload,
  FocusedPackImportRow,
  PagedResponse,
  ProductItem,
  ProductListParams,
  UpdateProductPayload,
} from "@/features/product/types/product.types";
import type { ParentCategoryItem, ChildCategoryItem } from "@/features/category/services/category.service";

export function getParentCategoriesForProductFilter() {
  return apiService.get<PagedResponse<ParentCategoryItem>>(
    `${ENDPOINTS.category.listParent}?skip=0&limit=100&requestType=dashboard`,
  );
}

export function getChildCategoriesForProductFilter(parentId: string) {
  return apiService.get<PagedResponse<ChildCategoryItem>>(
    `${ENDPOINTS.category.listChild(parentId)}?skip=0&limit=100&requestType=dashboard`,
  );
}

export function getProductListByChildCategory(childCategoryId: string, params: ProductListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("requestType", params.requestType);
  if (params.search) searchParams.set("search", params.search);
  const userType = params.userType ?? "admin";
  searchParams.set("userType", userType);

  return apiService.get<PagedResponse<ProductItem>>(
    `${ENDPOINTS.product.listByCategory(childCategoryId)}?${searchParams.toString()}`,
  );
}

export function createProduct(payload: CreateProductPayload) {
  return apiService.post(ENDPOINTS.product.create, payload);
}

export function updateProduct(payload: UpdateProductPayload) {
  return apiService.post(ENDPOINTS.product.update, payload);
}

export function deleteProduct(productId: string) {
  return apiService.delete(ENDPOINTS.product.delete(productId));
}

export function getFocusedPackImportTemplate() {
  return apiService.get<{ status?: number; body?: FocusedPackImportRow[]; message?: string }>(
    ENDPOINTS.product.importFocusedPackTemplate,
  );
}

export async function exportL3MProductStatusExcel(): Promise<ArrayBuffer> {
  const res = await axiosInstance.get<ArrayBuffer>(ENDPOINTS.product.exportL3MActiveStatus, {
    responseType: "arraybuffer",
  });
  return res.data;
}

export async function patchUpdateProductsByExcel(file: File) {
  const formData = new FormData();
  formData.append("updateProducts", file);
  const res = await axiosInstance.patch<{ message?: string }>(
    ENDPOINTS.product.updateByExcel,
    formData,
    { headers: { "Content-Type": false } },
  );
  return res.data;
}

export async function patchUpdateProductStatusByExcel(file: File) {
  const formData = new FormData();
  formData.append("3MActive", file);
  const res = await axiosInstance.patch<{ message?: string }>(
    ENDPOINTS.product.updateActiveStatusByExcel,
    formData,
    { headers: { "Content-Type": false } },
  );
  return res.data;
}

