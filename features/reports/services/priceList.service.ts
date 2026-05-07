"use client";

import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

type CustomerCategoryJsonResponse = {
  status?: number;
  body?: Array<{
    category?: string[];
  }>;
  message?: string;
};

/**
 * GET /user/get/customer/category — same shape as Ionic (body[0].category).
 */
export async function fetchCustomerCategories(executiveCode: string): Promise<string[]> {
  const res = await apiService.get<CustomerCategoryJsonResponse>(ENDPOINTS.user.getCustomerCategory, {
    params: { executiveCode },
  });
  const first = res?.body?.[0];
  const list = first?.category;
  return Array.isArray(list) ? list : [];
}

/**
 * GET /user/download/customer/category/price/list — PDF stream as arraybuffer.
 */
export async function downloadPriceListPdf(categoryName: string): Promise<ArrayBuffer> {
  return apiService.get<ArrayBuffer>(ENDPOINTS.user.downloadCustomerCategoryPriceList, {
    params: { categoryName },
    responseType: "arraybuffer",
  });
}
