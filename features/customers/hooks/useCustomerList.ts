"use client";

import { useCallback, useEffect, useState } from "react";
import { storageService } from "@/core/services/storage.service";
import type { UserDetails } from "@/features/auth/services/auth.service";
import {
  getAssociatedCustomerList,
  getCustomerList,
  getProvinces,
  type CustomerListItem,
  type ProvinceItem,
  type ProvincesRawBody,
} from "@/features/customers/services/customer.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseCustomerListResult = {
  list: CustomerListItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  province: string;
  provinces: ProvinceItem[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  setProvince: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
  isAdminHo: boolean;
  userExternalId?: string;
};

function normalizeProvinces(body: ProvincesRawBody | undefined): ProvinceItem[] {
  if (!body) return [];

  if (Array.isArray(body)) {
    return body as ProvinceItem[];
  }

  const maybeWithProvinces = body as { provinces?: string[] };
  if (Array.isArray(maybeWithProvinces.provinces)) {
    return maybeWithProvinces.provinces.map((name) => ({
      province: name,
    }));
  }

  return [body as ProvinceItem];
}

export function useCustomerList(): UseCustomerListResult {
  const [list, setList] = useState<CustomerListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [province, setProvince] = useState("");
  const [provinces, setProvinces] = useState<ProvinceItem[]>([]);
  const userDetails = typeof window !== "undefined" ? storageService.getUser<UserDetails>() : null;
  const isAdminHo = userDetails?.userType === "ADMINHO";
  const userExternalId =
    typeof userDetails?.externalId === "string" ? userDetails.externalId : undefined;

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const fetchProvinces = useCallback(async () => {
    try {
      const res = await getProvinces();
      const raw = res?.body;
      setProvinces(normalizeProvinces(raw));
    } catch {
      setProvinces([]);
    }
  }, []);

  useEffect(() => {
    fetchProvinces();
  }, [fetchProvinces]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = (page - 1) * pageSize;
      const provinceFilter =
        province && province !== "all" ? province : undefined;

      let res;
      if (isAdminHo) {
        res = await getCustomerList({
          skip,
          limit: pageSize,
          requestType: "dashboard",
          search: searchDebounced || undefined,
          province: provinceFilter,
        });
      } else {
        if (!userExternalId) {
          throw new Error("Missing externalId for current user");
        }
        res = await getAssociatedCustomerList({
          skip,
          limit: pageSize,
          externalId: userExternalId,
          searchKeyword: searchDebounced || undefined,
          province: provinceFilter,
        });
      }

      const first = res?.body?.[0];
      const data = first?.data ?? [];
      const totalCount = first?.totalCounts?.[0] ?? 0;
      setList(data);
      setTotal(totalCount);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load customers";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchDebounced, province, isAdminHo, userExternalId]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const refetch = useCallback(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const setPageSizeAndReset = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  return {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    search,
    province,
    provinces,
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: setSearchState,
    setProvince,
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    isAdminHo,
    userExternalId,
  };
}
