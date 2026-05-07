"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { HolidayItem } from "@/features/holiday/types/holiday.types";
import { getHolidays } from "@/features/holiday/services/holiday.service";

const DEFAULT_PAGE_SIZE = 10;
export const HOLIDAY_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export const HOLIDAY_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type UseHolidayListOptions = {
  appliedSearch?: string;
};

export type UseHolidayListResult = {
  list: HolidayItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  month: string;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setMonth: (month: string) => void;
  refetch: () => void;
  pageSizeOptions: readonly number[];
};

export function useHolidayList({ appliedSearch }: UseHolidayListOptions): UseHolidayListResult {
  const [list, setList] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);
  const [month, setMonthState] = useState("all");

  const params = useMemo(() => {
    const skip = page === 1 ? 0 : (page - 1) * pageSize;
    return {
      skip,
      limit: pageSize,
      month,
      search: appliedSearch,
    };
  }, [page, pageSize, month, appliedSearch]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getHolidays(params);
      const first = res?.body?.[0];
      const rows = first?.data ?? [];
      const totalCount = first?.totalCounts?.[0] ?? 0;
      setList(Array.isArray(rows) ? rows : []);
      setTotal(typeof totalCount === "number" ? totalCount : 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load holidays";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const setPage = useCallback((next: number) => {
    setPageState(next);
  }, []);

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPageState(1);
  }, []);

  const setMonth = useCallback((next: string) => {
    setMonthState(next);
    setPageState(1);
  }, []);

  const refetch = useCallback(() => {
    void fetchList();
  }, [fetchList]);

  return {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    month,
    setPage,
    setPageSize,
    setMonth,
    refetch,
    pageSizeOptions: HOLIDAY_PAGE_SIZE_OPTIONS,
  };
}
