"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChildCategoryItem } from "@/features/category/services/category.service";
import { getChildCategoriesForProductFilter } from "@/features/product/services/product.service";

export type UseChildCategoriesForProductResult = {
  children: ChildCategoryItem[];
  loading: boolean;
  parentId: string;
  setParentId: (id: string) => void;
  refetch: () => void;
};

export function useChildCategoriesForProduct(): UseChildCategoriesForProductResult {
  const [children, setChildren] = useState<ChildCategoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [parentId, setParentId] = useState("");

  const fetchChildren = useCallback(async () => {
    if (!parentId) {
      setChildren([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getChildCategoriesForProductFilter(parentId);
      const first = res?.body?.[0];
      setChildren(first?.data ?? []);
    } catch {
      setChildren([]);
    } finally {
      setLoading(false);
    }
  }, [parentId]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  return { children, loading, parentId, setParentId, refetch: fetchChildren };
}

