"use client";

import { useCallback, useEffect, useState } from "react";
import type { FeedItem } from "@/features/feeds/types/feeds.types";
import { getFeeds } from "@/features/feeds/services/feeds.service";

const DEFAULT_PAGE_SIZE = 10;

export type UseFeedsListResult = {
  list: FeedItem[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  refetch: () => void;
};

export function useFeedsList(): UseFeedsListResult {
  const [list, setList] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchFeeds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = page === 1 ? 0 : (page - 1) * DEFAULT_PAGE_SIZE;
      const res = await getFeeds({ skip, limit: DEFAULT_PAGE_SIZE });
      const first = res?.body?.[0];
      setList(first?.data ?? []);
      setTotal(first?.totalCounts?.[0] ?? 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load feeds";
      setError(msg);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void fetchFeeds();
  }, [fetchFeeds]);

  const refetch = useCallback(() => {
    void fetchFeeds();
  }, [fetchFeeds]);

  return {
    list,
    loading,
    error,
    total,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    setPage,
    refetch,
  };
}
