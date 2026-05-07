"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ProductItem } from "@/features/product/types/product.types";
import { getProductListByChildCategory } from "@/features/product/services/product.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseProductListResult = {
  list: ProductItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  childCategoryId: string;
  setChildCategoryId: (id: string) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
};

export function useProductList(): UseProductListResult {
  const [list, setList] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [childCategoryId, setChildCategoryId] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const params = useMemo(() => {
    const skip = (page - 1) * pageSize;
    return {
      skip,
      limit: pageSize,
      requestType: "dashboard",
      userType: "admin" as const,
      search: searchDebounced || undefined,
    };
  }, [page, pageSize, searchDebounced]);

  const fetchProducts = useCallback(async () => {
    if (!childCategoryId) {
      setList([]);
      setTotal(0);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getProductListByChildCategory(childCategoryId, params);
      const first = res?.body?.[0];
      setList(first?.data ?? []);
      setTotal(first?.totalCounts?.[0] ?? 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [childCategoryId, params]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const refetch = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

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
    childCategoryId,
    setChildCategoryId: (id) => {
      setChildCategoryId(id);
      setPage(1);
    },
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: (v) => {
      setSearchState(v);
      setPage(1);
    },
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  };
}

