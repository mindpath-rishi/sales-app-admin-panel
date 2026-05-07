"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";

export type DashboardStatsParams = {
  fromDate: string; // format: YYYY-MM-DD
  toDate: string; // format: YYYY-MM-DD
};

export type KpiValue = {
  value: number;
  previous: number;
  growthPct: number | null;
};

export type DashboardKpis = {
  totalSales: KpiValue;
  totalOrders: KpiValue;
  totalQuantity: KpiValue;
  avgOrderValue: KpiValue;
};

export type OrderTrendPoint = {
  date: string;
  orderCount: number;
  sales: number;
};

export type OrderTrend = {
  granularity: string;
  points: OrderTrendPoint[];
};

export type CategoryDistributionItem = {
  categoryId: string;
  label: string;
  sales: number;
  quantity: number;
  percentage: number;
};

export type TopProductItem = {
  productId: string;
  name?: string;
  code?: string;
  productName?: string;
  productCode?: string;
  quantity: number;
  sales: number;
};

export type RecentOrderItem = {
  orderId: string;
  orderTotal: number;
  status: string;
  lastUpdatedAt: number;
  customerName: string;
  customerExternalId: string;
  province: string;
};

export type DashboardStatsBody = {
  kpis: DashboardKpis;
  orderTrend: OrderTrend;
  categoryDistribution: CategoryDistributionItem[];
  topProducts: TopProductItem[];
  recentOrders: RecentOrderItem[];
};

export type DashboardStatsResponse = {
  status: number;
  body: DashboardStatsBody;
};

export function getDashboardStats(params: DashboardStatsParams) {
  const search = new URLSearchParams({
    fromDate: params.fromDate,
    toDate: params.toDate,
  }).toString();

  return apiService.get<DashboardStatsResponse>(
    `${ENDPOINTS.dashboard.stats}?${search}`,
  );
}

// Executive dashboard types and API
export type ExecutiveDashboardItem = {
  _id: string;
  userType: string;
  customerCode: string;
  currentOutStanding: number;
  thirtyDaysOutStanding: number;
  creditLimit: number;
  lastUpdatedAt: number | string;

  /** API uses lowercase suffixes, e.g. `targettotal`, `achievetotal`. */
  targettotal?: number;
  ftdtotal?: number;
  achievetotal?: number;
  lymtdtotal?: number;
  lmtdtotal?: number;
  landingtotal?: number;

  // Brand-specific values use normalized category keys, e.g. targetamazon, achieveamazon.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export type ExecutiveDashboardResponse = {
  status: number;
  body: ExecutiveDashboardItem[];
};

export async function getExecutiveDashboard(externalId: string) {
  return apiService.get<ExecutiveDashboardResponse>(
    ENDPOINTS.user.getDashboard(encodeURIComponent(externalId)),
  );
}

export type ParentCategory = {
  _id: string;
  name: string;
};

export type CategoryListResponse = {
  status: number;
  message: string;
  body: ParentCategory[];
};

export async function getParentCategories() {
  return apiService.get<CategoryListResponse>(
    "/category/list/parent",
  );
}

