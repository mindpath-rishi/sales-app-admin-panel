"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getParentCategoryList,
  type ParentCategoryItem,
} from "@/features/category/services/category.service";

const FILTER_FETCH_LIMIT = 100;

export type UseParentCategoriesForFilterResult = {
  parents: ParentCategoryItem[];
  loading: boolean;
  refetch: () => void;
};

export function useParentCategoriesForFilter(): UseParentCategoriesForFilterResult {
  const [parents, setParents] = useState<ParentCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchParents = useCallback(async () => {
    try {
      const res = await getParentCategoryList({
        skip: 0,
        limit: FILTER_FETCH_LIMIT,
        requestType: "dashboard",
      });
      const first = res?.body?.[0];
      const data = first?.data ?? [];
      setParents(data);
    } catch {
      setParents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParents();
  }, [fetchParents]);

  return { parents, loading, refetch: fetchParents };
}
