"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getParentCategoryList,
  type ParentCategoryItem,
} from "@/features/category/services/category.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseParentCategoryListResult = {
  list: ParentCategoryItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
};

export function useParentCategoryList(): UseParentCategoryListResult {
  const [list, setList] = useState<ParentCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const fetchParents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = (page - 1) * pageSize;
      const res = await getParentCategoryList({
        skip,
        limit: pageSize,
        requestType: "dashboard",
        search: searchDebounced || undefined,
      });
      const first = res?.body?.[0];
      const data = first?.data ?? [];
      const totalCount = first?.totalCounts?.[0] ?? 0;
      setList(data);
      setTotal(totalCount);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load parent categories";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchDebounced]);

  useEffect(() => {
    fetchParents();
  }, [fetchParents]);

  const refetch = useCallback(() => {
    fetchParents();
  }, [fetchParents]);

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
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: setSearchState,
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  };
}
