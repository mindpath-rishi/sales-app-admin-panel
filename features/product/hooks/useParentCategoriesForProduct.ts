"use client";

import { useCallback, useEffect, useState } from "react";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import { getParentCategoriesForProductFilter } from "@/features/product/services/product.service";

export type UseParentCategoriesForProductResult = {
  parents: ParentCategoryItem[];
  loading: boolean;
  refetch: () => void;
};

export function useParentCategoriesForProduct(): UseParentCategoriesForProductResult {
  const [parents, setParents] = useState<ParentCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchParents = useCallback(async () => {
    try {
      const res = await getParentCategoriesForProductFilter();
      const first = res?.body?.[0];
      setParents(first?.data ?? []);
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

