"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getExecutiveList,
  getProvinces,
  type ExecutiveListItem,
  type ProvinceItem,
  type ProvincesRawBody,
} from "@/features/executives/services/executive.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseExecutiveListResult = {
  list: ExecutiveListItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  province: string;
  userType: string;
  provinces: ProvinceItem[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  setProvince: (value: string) => void;
  setUserType: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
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

export function useExecutiveList(): UseExecutiveListResult {
  const [list, setList] = useState<ExecutiveListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [province, setProvince] = useState("");
  const [userType, setUserTypeState] = useState("all");
  const [provinces, setProvinces] = useState<ProvinceItem[]>([]);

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

  const fetchExecutives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = (page - 1) * pageSize;
      const res = await getExecutiveList({
        skip,
        limit: pageSize,
        requestType: "dashboard",
        search: searchDebounced || undefined,
        province: province && province !== "all" ? province : undefined,
        userType: userType && userType !== "all" ? userType : undefined,
      });
      const first = res?.body?.[0];
      const data = first?.data ?? [];
      const totalCount = first?.totalCounts?.[0] ?? 0;
      setList(data);
      setTotal(totalCount);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load executives";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchDebounced, province, userType]);

  useEffect(() => {
    fetchExecutives();
  }, [fetchExecutives]);

  const refetch = useCallback(() => {
    fetchExecutives();
  }, [fetchExecutives]);

  const setPageSizeAndReset = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const setUserType = useCallback((value: string) => {
    setUserTypeState(value);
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
    userType,
    provinces,
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: setSearchState,
    setProvince,
    setUserType,
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  };
}
