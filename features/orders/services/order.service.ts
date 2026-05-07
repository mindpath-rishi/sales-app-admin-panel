"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";

export type OrderUserDetail = {
  _id: string;
  name: string;
  externalId: string;
  province?: string;
  country?: string;
  [key: string]: unknown;
};

export type OrderProductDetail = {
  _id: string;
  name: string;
  productCode: string;
  productSysCode?: string;
  price: number;
  [key: string]: unknown;
};

export type OrderProductListItem = {
  productId: string;
  quantity: number;
  price: number;
  netWeight: number;
  tkPoint?: number;
  productSysCode?: string;
  productDetail?: OrderProductDetail;
  [key: string]: unknown;
};

export type OrderListItem = {
  _id: string;
  orderId: string;
  orderTotal: number;
  totalNetWeight?: number;
  totalTkPoints?: number;
  status: string;
  province: string;
  lastUpdatedAt: number | string;
  invoiced?: boolean | string;
  userDetail?: OrderUserDetail;
  salesmanName?: string;
  salesmanCode?: string;
  erpOrderNo?: number;
  erpInvoiceNo?: number;
  erpOrderDate?: string;
  erpInvoiceDate?: string;
  productList?: OrderProductListItem[];
  [key: string]: unknown;
};

export type SalesmanItem = {
  _id: string;
  externalId: string;
  name: string;
  province?: string;
  country?: string;
  userType?: string;
  [key: string]: unknown;
};

export type OrderListParams = {
  skip: number;
  limit: number;
  requestType: string;
  /** Backend `getOrderList` reads `searchKeyword`, not `search`. */
  searchKeyword?: string;
  status?: string;
  salesmanCode?: string | string[];
};

export type OrderListResponseBodyItem = {
  data: OrderListItem[];
  totalCounts: number[];
};

export type OrderListResponse = {
  status: number;
  body: OrderListResponseBodyItem[];
};

export type OrderDetailResponse = {
  status: number;
  body: OrderListItem[];
};

export type SalesmenResponse = {
  status: number;
  body: SalesmanItem[];
};

export function getOrderList(params: OrderListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("requestType", params.requestType);
  if (params.searchKeyword) searchParams.set("searchKeyword", params.searchKeyword);
  if (params.status) searchParams.set("status", params.status);
  const sc = params.salesmanCode;
  if (sc !== undefined && sc !== null) {
    if (Array.isArray(sc)) {
      for (const code of sc) {
        if (code) searchParams.append("salesmanCode", code);
      }
    } else if (sc) {
      searchParams.set("salesmanCode", sc);
    }
  }

  return apiService.get<OrderListResponse>(
    `${ENDPOINTS.order.list}?${searchParams.toString()}`
  );
}

export function getOrderDetail(orderId: string) {
  return apiService.get<OrderDetailResponse>(ENDPOINTS.order.detail(orderId));
}

export function getSalesmen() {
  return apiService.get<SalesmenResponse>(ENDPOINTS.user.salesmen);
}
