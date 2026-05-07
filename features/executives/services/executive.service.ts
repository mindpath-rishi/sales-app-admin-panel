"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";

export type ExecutiveListItem = {
  _id: string;
  externalId?: string;
  name: string;
  province?: string;
  userLoginId?: string;
  userType?: string;
  isActive?: boolean;
  associatedStore?: string[];
  [key: string]: unknown;
};

export type ProvinceItem = {
  _id?: string;
  name?: string;
  province?: string;
  [key: string]: unknown;
};

export type ExecutiveListParams = {
  skip: number;
  limit: number;
  requestType: string;
  search?: string;
  province?: string;
  userType?: string;
};

export type ExecutiveListResponseBodyItem = {
  data: ExecutiveListItem[];
  totalCounts: number[];
};

export type ExecutiveListResponse = {
  status?: number;
  body: ExecutiveListResponseBodyItem[];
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

export type ExecutiveDashboardItem = {
  _id: string;
  userType: string;
  customerCode: string;
  parentId?: string;
  currentOutStanding: string | number;
  thirtyDaysOutStanding: number | string;
  creditLimit: string | number;
  lastUpdatedAt: number;
  targetTotal: number;
  achieveTotal: number;
  ftdTotal?: number;
  lmtdTotal?: number;
  lymtdTotal?: number;
  [key: string]: unknown;
};

export type ExecutiveDashboardResponse = {
  status: number;
  body: ExecutiveDashboardItem[];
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

export type RoutePoint = {
  lat: number;
  lng: number;
  [key: string]: unknown;
};

export type RoutesResponse = {
  status?: number;
  body?: Array<{
    routes?: Record<string, RoutePoint[]>;
    [key: string]: unknown;
  }>;
};

export type SmAttendanceTotal = {
  month: string | number | Date;
  totalCounts: number;
  [key: string]: unknown;
};

export type ExecutiveAttendanceTotalsResponse = {
  status?: number;
  body?: {
    attendance?: SmAttendanceTotal[];
    [key: string]: unknown;
  };
};

export type SmAttendanceByDay = {
  date: string;
  punchInTime: string | number | Date | null;
  punchOutTime?: string | number | Date | null;
  [key: string]: unknown;
};

export type ExecutiveAttendanceByMonthResponse = {
  status?: number;
  body?: {
    attendance?: Record<string, SmAttendanceByDay[]>;
    [key: string]: unknown;
  };
};

export function getExecutiveDashboard(externalId: string) {
  return apiService.get<ExecutiveDashboardResponse>(ENDPOINTS.user.getDashboard(externalId));
}

export function getParentCategories() {
  return apiService.get<ParentCategoryResponse>(ENDPOINTS.category.listParent);
}

export function getRoutes(externalId: string, date: string) {
  return apiService.get<RoutesResponse>(ENDPOINTS.user.routes(externalId, date));
}

export function getExecutiveAttendanceTotals(externalId: string) {
  return apiService.get<ExecutiveAttendanceTotalsResponse>(
    ENDPOINTS.user.attendanceTotal(externalId),
  );
}

export function getExecutiveAttendanceByMonth(externalId: string, month: string) {
  return apiService.get<ExecutiveAttendanceByMonthResponse>(
    ENDPOINTS.user.attendanceDetail(externalId, month),
  );
}

export function getExecutiveList(params: ExecutiveListParams) {
  const searchParams = new URLSearchParams();
  searchParams.set("skip", String(params.skip));
  searchParams.set("limit", String(params.limit));
  searchParams.set("requestType", params.requestType);
  if (params.search) searchParams.set("search", params.search);
  if (params.province) searchParams.set("province", params.province);
  if (params.userType) searchParams.set("userType", params.userType);

  return apiService.get<ExecutiveListResponse>(
    `${ENDPOINTS.user.listSalesman}?${searchParams.toString()}`
  );
}

export function getProvinces() {
  return apiService.get<ProvincesResponse>(ENDPOINTS.user.provinces);
}
