"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getChildCategoryList,
  type ChildCategoryItem,
} from "@/features/category/services/category.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseChildCategoryListResult = {
  list: ChildCategoryItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  parentId: string;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  setParentId: (id: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
};

export function useChildCategoryList(): UseChildCategoryListResult {
  const [list, setList] = useState<ChildCategoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [parentId, setParentId] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const fetchChildren = useCallback(async () => {
    if (!parentId) {
      setList([]);
      setTotal(0);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const skip = (page - 1) * pageSize;
      const res = await getChildCategoryList(parentId, {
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
      const msg = err instanceof Error ? err.message : "Failed to load child categories";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [parentId, page, pageSize, searchDebounced]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const refetch = useCallback(() => {
    fetchChildren();
  }, [fetchChildren]);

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
    parentId,
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: setSearchState,
    setParentId,
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  };
}
