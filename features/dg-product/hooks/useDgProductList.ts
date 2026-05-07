"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";
import { getDgProductList } from "@/features/dg-product/services/dg-product.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseDgProductListResult = {
  list: DgCompProductItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  subCategory: string;
  parentCategoryName: string | undefined;
  brand: string;
  setSubCategory: (v: string) => void;
  setParentCategoryName: (v: string | undefined) => void;
  setBrand: (v: string) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
};

export function useDgProductList(): UseDgProductListResult {
  const [list, setList] = useState<DgCompProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [subCategory, setSubCategoryState] = useState("");
  const [parentCategoryName, setParentCategoryNameState] = useState<string | undefined>(undefined);
  const [brand, setBrandState] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo(() => {
    const skip = (page - 1) * pageSize;
    return {
      skip: String(skip),
      limit: String(pageSize),
      requestType: "dashboard",
      searchKeyword: searchDebounced || undefined,
      subCategory: subCategory || undefined,
      parentCategoryName,
      brand,
    };
  }, [page, pageSize, searchDebounced, subCategory, parentCategoryName, brand]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDgProductList(query);
      const first = res?.body?.[0];
      setList(first?.data ?? []);
      setTotal(first?.totalCounts?.[0] ?? 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load DG products";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const refetch = useCallback(() => {
    fetchList();
  }, [fetchList]);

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
    subCategory,
    parentCategoryName,
    brand,
    setSubCategory: (v) => {
      setSubCategoryState(v);
      setPage(1);
    },
    setParentCategoryName: (v) => {
      setParentCategoryNameState(v);
      setPage(1);
    },
    setBrand: (v) => {
      setBrandState(v);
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
