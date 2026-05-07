"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import { getParentCategoryList, normalizeCategoryListBody } from "@/features/category/services/category.service";
import { getSmRanking } from "@/features/sm-rankings/services/sm-rankings.service";
import type {
  GrandTotals,
  PreparedSmRow,
  RawSmRankingRow,
  SmRankingSortColumn,
  SortDirection,
} from "@/features/sm-rankings/types/sm-rankings.types";
import {
  applyFiltersAndSort,
  computeGrandTotals,
  dedupeSmRankingRows,
  downloadSmRankingsCsv,
  prepareTableRows,
} from "@/features/sm-rankings/utils/smRankingsTable";

const TOTAL_LABEL = "Total";

type SortState = {
  column: SmRankingSortColumn;
  direction: SortDirection;
};

export type UseSmRankingsPageArgs = {
  externalId: string | undefined;
  userType: string | undefined;
};

export function useSmRankingsPage({ externalId, userType }: UseSmRankingsPageArgs) {
  const [rawRankData, setRawRankData] = useState<RawSmRankingRow[]>([]);
  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState(TOTAL_LABEL);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortState, setSortState] = useState<SortState>({
    column: "rank",
    direction: "asc",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!externalId || !userType) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [rankRes, catRes] = await Promise.all([
        getSmRanking({ externalId, userType }),
        getParentCategoryList({ skip: 0, limit: 5000 }),
      ]);

      const body = rankRes?.body;
      const list = Array.isArray(body) && body.length > 0 ? body : [];
      setRawRankData(dedupeSmRankingRows(list));

      const catBody = catRes?.body;
      setParentCategories(normalizeCategoryListBody<ParentCategoryItem>(catBody));
    } catch {
      setRawRankData([]);
      setError("Failed to load SM rankings.");
    } finally {
      setLoading(false);
    }
  }, [externalId, userType]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const originalFilteredData = useMemo(
    () => prepareTableRows(rawRankData, selectedCategoryLabel),
    [rawRankData, selectedCategoryLabel],
  );

  const filteredSmData = useMemo(
    () =>
      applyFiltersAndSort(
        originalFilteredData,
        searchTerm,
        sortState.column,
        sortState.direction,
      ),
    [originalFilteredData, searchTerm, sortState.column, sortState.direction],
  );

  const grandTotals: GrandTotals = useMemo(
    () => computeGrandTotals(filteredSmData),
    [filteredSmData],
  );

  const sortData = useCallback((column: SmRankingSortColumn) => {
    setSortState((prev) =>
      prev.column === column
        ? { column, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { column, direction: "asc" },
    );
  }, []);

  const exportToCSV = useCallback(() => {
    downloadSmRankingsCsv(filteredSmData, grandTotals, selectedCategoryLabel);
  }, [filteredSmData, grandTotals, selectedCategoryLabel]);

  const categoryOptions = useMemo(() => {
    return [TOTAL_LABEL, ...parentCategories.map((c) => c.name).filter(Boolean)];
  }, [parentCategories]);

  return {
    loading,
    error,
    refetch: fetchAll,
    categoryOptions,
    selectedCategoryLabel,
    setSelectedCategoryLabel,
    searchTerm,
    setSearchTerm,
    sortColumn: sortState.column,
    sortDirection: sortState.direction,
    sortData,
    filteredSmData,
    grandTotals,
    exportToCSV,
  };
}
