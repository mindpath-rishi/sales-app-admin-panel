"use client";

import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  getDashboardStats,
  type DashboardStatsBody,
} from "@/features/dashboard/services/dashboard.service";

export type UseDashboardStatsResult = {
  stats: DashboardStatsBody | null;
  loading: boolean;
  error: string | null;
  currentRange: { from: string; to: string } | null;
  onDateRangeChange: (from: string, to: string) => Promise<void>;
};

export function useDashboardStats(): UseDashboardStatsResult {
  const [stats, setStats] = useState<DashboardStatsBody | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentRange, setCurrentRange] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const fetchStats = useCallback(async (from: string, to: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashboardStats({ fromDate: from, toDate: to });
      setStats(response.body);
      setCurrentRange({ from, to });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch dashboard stats", err);
      setError("Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDateRangeChange = useCallback(
    async (from: string, to: string) => {
      await fetchStats(from, to);
    },
    [fetchStats],
  );

  useEffect(() => {
    const startOfMonth = dayjs().startOf("month").format("YYYY-MM-DD");
    const endOfMonth = dayjs().endOf("month").format("YYYY-MM-DD");
    fetchStats(startOfMonth, endOfMonth).catch(() => {
      // error state is already handled in fetchStats
    });
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    currentRange,
    onDateRangeChange: handleDateRangeChange,
  };
}

