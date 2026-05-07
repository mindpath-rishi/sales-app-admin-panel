"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getParentCategoryList,
  normalizeCategoryListBody,
  type ParentCategoryItem,
} from "@/features/category/services/category.service";

/** Matches Angular `tk-product` / add-tk-comp `fetchParentCategory(0, 40|30, 'none', 'true')`. */
const DG_PARENT_CATEGORY_LIMIT = 40;

export type UseParentCategoriesForDgProductResult = {
  parents: ParentCategoryItem[];
  loading: boolean;
  refetch: () => void;
};

export function useParentCategoriesForDgProduct(): UseParentCategoriesForDgProductResult {
  const [parents, setParents] = useState<ParentCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchParents = useCallback(async () => {
    try {
      const res = await getParentCategoryList({
        skip: 0,
        limit: DG_PARENT_CATEGORY_LIMIT,
        requestType: "none",
        isCapturingFlow: "true",
      });
      setParents(normalizeCategoryListBody<ParentCategoryItem>(res?.body));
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
