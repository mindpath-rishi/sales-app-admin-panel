import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type ProductInventoryDetail = {
  storeName?: string;
  storeAlias?: string;
  inventory?: number;
  inTransit?: number;
  [key: string]: unknown;
};

export type ProductStockItem = {
  productCode?: string;
  name?: string;
  inventoryDetails?: ProductInventoryDetail[];
  lastUpdatedAt?: number | string;
  [key: string]: unknown;
};

export type ProductStockQuery = {
  skip: string;
  limit: string;
  requestType: "dashboard";
  search?: string;
  parentCategoryId?: string;
  childCategoryId?: string;
  responseType?: "EXCEL";
};

type ProductStockJsonResponse = {
  body?: Array<{
    data?: ProductStockItem[];
    totalCounts?: number[];
  }>;
};

export type ProductStockResult = {
  rows: ProductStockItem[];
  total: number;
  lastUpdatedAt?: number | string;
};

export async function fetchProductStockJson(
  query: ProductStockQuery,
): Promise<ProductStockResult> {
  const res = await apiService.get<ProductStockJsonResponse>(ENDPOINTS.product.fetchInventory, {
    params: query,
  });

  const first = res?.body?.[0];
  const rows = first?.data ?? [];
  const total = first?.totalCounts?.[0] ?? 0;
  const lastUpdatedAt = rows?.[0]?.lastUpdatedAt;

  return { rows, total, lastUpdatedAt };
}

export async function fetchProductStockExcel(
  query: ProductStockQuery,
): Promise<ArrayBuffer> {
  const res = await apiService.get<ArrayBuffer>(ENDPOINTS.product.fetchInventory, {
    params: query,
    responseType: "arraybuffer",
  });

  return res;
}

