"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";
import type {
  CreateCompProductPayload,
  CreateDgProductPayload,
  PagedResponse,
  DgCompProductItem,
  DgProductListParams,
} from "@/features/dg-product/types/dg-product.types";

export function getDgProductList(params: DgProductListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", params.skip);
  searchParams.set("limit", params.limit);
  searchParams.set("requestType", params.requestType);
  if (params.searchKeyword) searchParams.set("searchKeyword", params.searchKeyword);
  if (params.subCategory) searchParams.set("subCategory", params.subCategory);
  if (params.parentCategoryName) searchParams.set("parentCategoryName", params.parentCategoryName);
  if (params.brand) searchParams.set("brand", params.brand);
  if (params.isRequestForFile) searchParams.set("isRequestForFile", "true");

  return apiService.get<PagedResponse<DgCompProductItem>>(
    `${ENDPOINTS.dgProduct.list}?${searchParams.toString()}`,
  );
}

export function createDgProduct(payload: CreateDgProductPayload) {
  return apiService.post(ENDPOINTS.dgProduct.create, payload);
}

export function createCompProduct(payload: CreateCompProductPayload) {
  return apiService.post(ENDPOINTS.dgProduct.createComp, payload);
}

export function editDgProduct(product: DgCompProductItem) {
  return axiosInstance.patch(ENDPOINTS.dgProduct.editDg, product).then((r) => r.data);
}

export function editCompProduct(product: DgCompProductItem) {
  return axiosInstance.patch(ENDPOINTS.dgProduct.editComp, product).then((r) => r.data);
}

export function deleteDgProduct(_id: string) {
  return apiService.delete(ENDPOINTS.dgProduct.deleteDg, { params: { _id } });
}

export function deleteCompProduct(productCode: string) {
  return apiService.delete(ENDPOINTS.dgProduct.deleteComp, { params: { productCode } });
}

export function uploadDgProductsExcel(file: File) {
  const formData = new FormData();
  formData.append("tkProducts", file);
  return axiosInstance
    .post<{ message?: string }>(ENDPOINTS.dgProduct.uploadTk, formData, {
      headers: { "Content-Type": false },
    })
    .then((r) => r.data);
}

export function uploadCompProductsExcel(file: File) {
  const formData = new FormData();
  formData.append("compProducts", file);
  return axiosInstance
    .post<{ message?: string }>(ENDPOINTS.dgProduct.uploadComp, formData, {
      headers: { "Content-Type": false },
    })
    .then((r) => r.data);
}
