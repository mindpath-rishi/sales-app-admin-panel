"use client";

import { useCallback, useEffect, useState } from "react";
import { storageService } from "@/core/services/storage.service";
import type { UserDetails } from "@/features/auth/services/auth.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import {
  getOrderList,
  getSalesmen,
  type OrderListItem,
  type SalesmanItem,
} from "@/features/orders/services/order.service";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 400;

export type UseOrderListResult = {
  list: OrderListItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  status: string;
  salesmanCode: string;
  salesmen: SalesmanItem[];
  isAdminHo: boolean;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearch: (value: string) => void;
  setStatus: (value: string) => void;
  setSalesmanCode: (value: string) => void;
  refetch: () => void;
  pageSizeOptions: number[];
  userExternalId?: string;
};

export function useOrderList(): UseOrderListResult {
  const [list, setList] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearchState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [salesmanCode, setSalesmanCode] = useState("");
  const [adminSalesmanFilterTouched, setAdminSalesmanFilterTouched] = useState(false);
  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenReady, setSalesmenReady] = useState(false);

  const userDetails = typeof window !== "undefined" ? storageService.getUser<UserDetails>() : null;
  const isAdminHo = userDetails?.userType === "ADMINHO";
  const userExternalId =
    typeof userDetails?.externalId === "string" ? userDetails.externalId : undefined;

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setSalesmenReady(false);

    (async () => {
      try {
        if (isAdminHo) {
          const res = await getSalesmen();
          if (!cancelled) setSalesmen(res?.body ?? []);
        } else if (userExternalId) {
          const res = await getAssociatedSalesmen(userExternalId);
          if (!cancelled) setSalesmen(res?.body ?? []);
        } else if (!cancelled) {
          setSalesmen([]);
        }
      } catch {
        if (!cancelled) setSalesmen([]);
      } finally {
        if (!cancelled) setSalesmenReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAdminHo, userExternalId]);

  const fetchOrders = useCallback(async () => {
    if (!salesmenReady) return;

    setLoading(true);
    setError(null);
    try {
      if (!isAdminHo && !userExternalId) {
        throw new Error("Missing externalId for current user");
      }

      const skip = (page - 1) * pageSize;

      let resolvedSalesmanCode: string | string[] | undefined;
      if (isAdminHo) {
        resolvedSalesmanCode =
          adminSalesmanFilterTouched && salesmanCode && salesmanCode !== "all"
            ? salesmanCode
            : undefined;
      } else {
        const pickAll =
          !salesmanCode || salesmanCode === "all";
        if (pickAll) {
          resolvedSalesmanCode = salesmen.map((s) => s.externalId);
        } else {
          resolvedSalesmanCode = salesmanCode;
        }
      }

      if (
        !isAdminHo &&
        Array.isArray(resolvedSalesmanCode) &&
        resolvedSalesmanCode.length === 0
      ) {
        setList([]);
        setTotal(0);
        setLoading(false);
        return;
      }

      const res = await getOrderList({
        skip,
        limit: pageSize,
        requestType: "dashboard",
        searchKeyword: searchDebounced || undefined,
        status: status === "all" || !status ? undefined : status,
        salesmanCode: resolvedSalesmanCode,
      });
      const first = res?.body?.[0];
      const data = first?.data ?? [];
      const totalCount = first?.totalCounts?.[0] ?? 0;
      setList(data);
      setTotal(totalCount);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load orders";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    pageSize,
    searchDebounced,
    status,
    salesmanCode,
    isAdminHo,
    userExternalId,
    adminSalesmanFilterTouched,
    salesmenReady,
    salesmen,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const refetch = useCallback(() => {
    fetchOrders();
  }, [fetchOrders]);

  const setPageSizeAndReset = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const handleSalesmanCodeChange = useCallback(
    (value: string) => {
      if (isAdminHo) {
        setAdminSalesmanFilterTouched(true);
      }
      setSalesmanCode(value);
    },
    [isAdminHo],
  );

  return {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    search,
    status,
    salesmanCode,
    salesmen,
    isAdminHo,
    setPage,
    setPageSize: setPageSizeAndReset,
    setSearch: setSearchState,
    setStatus,
    setSalesmanCode: handleSalesmanCodeChange,
    refetch,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    userExternalId,
  };
}
