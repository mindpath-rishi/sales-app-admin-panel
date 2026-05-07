"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getChildCategoryList,
  normalizeCategoryListBody,
  type ChildCategoryItem,
} from "@/features/category/services/category.service";

/** Matches Angular `fetchChildCategory(parentId, 0, 30, 'true')` — no `requestType` query param. */
const DG_CHILD_CATEGORY_LIMIT = 30;

export type UseChildCategoriesForDgProductResult = {
  children: ChildCategoryItem[];
  loading: boolean;
  parentId: string;
  setParentId: (id: string) => void;
  refetch: () => void;
};

export function useChildCategoriesForDgProduct(): UseChildCategoriesForDgProductResult {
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
      const res = await getChildCategoryList(parentId, {
        skip: 0,
        limit: DG_CHILD_CATEGORY_LIMIT,
        isCapturingFlow: "true",
      });
      setChildren(normalizeCategoryListBody<ChildCategoryItem>(res?.body));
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
