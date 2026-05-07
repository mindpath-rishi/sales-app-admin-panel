"use client";

import dayjs, { type Dayjs } from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listMceExecutives } from "@/features/reports/services/reports.service";
import type { ExecutiveListItem } from "@/features/reports/services/reports.service";
import { fetchMilkCollectionPoint } from "../services/milk-collection.service";
import type { MilkCollectionRow } from "../types/milk-collection.types";

const SEARCH_DEBOUNCE_MS = 400;

function initialApiRange(): { fromDate: string; toDate: string; fromUi: Dayjs; toUi: Dayjs } {
  const currentDate = dayjs().format("YYYY-MM-DD");
  const fromDate = dayjs(currentDate).subtract(7, "day").toISOString();
  const toDate = dayjs(currentDate).add(1, "day").toISOString();
  return {
    fromDate,
    toDate,
    fromUi: dayjs(currentDate).subtract(7, "day"),
    toUi: dayjs(currentDate),
  };
}

export function useMilkCollectionPage() {
  const init = useMemo(() => initialApiRange(), []);
  const [fromUi, setFromUi] = useState<Dayjs>(init.fromUi);
  const [toUi, setToUi] = useState<Dayjs>(init.toUi);
  const [fromDate, setFromDate] = useState(init.fromDate);
  const [toDate, setToDate] = useState(init.toDate);

  const [mceList, setMceList] = useState<ExecutiveListItem[]>([]);
  const [mceReady, setMceReady] = useState(false);
  const [selectedMceKey, setSelectedMceKey] = useState<string>("All");
  const [mceExternalId, setMceExternalId] = useState<string | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [rows, setRows] = useState<MilkCollectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput]);

  const applyDateRange = useCallback((from: Dayjs, to: Dayjs) => {
    setFromUi(from);
    setToUi(to);
    setFromDate(from.startOf("day").toISOString());
    setToDate(to.add(1, "day").startOf("day").toISOString());
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await listMceExecutives();
        if (!cancelled) setMceList(list);
      } catch {
        if (!cancelled) setMceList([]);
      } finally {
        if (!cancelled) setMceReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const skip = page === 1 ? 0 : (page - 1) * pageSize;
      const { rows: nextRows, total: nextTotal } = await fetchMilkCollectionPoint({
        mceCode: mceExternalId,
        skip,
        limit: pageSize,
        fromDate,
        toDate,
        searchKey: searchDebounced || undefined,
      });
      setRows(nextRows);
      setTotal(nextTotal);
    } catch (e) {
      setListError(e instanceof Error ? e.message : "Failed to load milk collection");
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, fromDate, toDate, mceExternalId, searchDebounced]);

  useEffect(() => {
    load();
  }, [load]);

  const onMceChange = useCallback((value: string) => {
    setSelectedMceKey(value);
    if (value === "All") {
      setMceExternalId(undefined);
    } else {
      const id = value.split("/")[0];
      setMceExternalId(id || undefined);
    }
    setPage(1);
  }, []);

  const onRangeChange = useCallback(
    (from: Dayjs | null, to: Dayjs | null) => {
      if (!from || !to) return;
      applyDateRange(from, to);
      setPage(1);
    },
    [applyDateRange],
  );

  const onPageSizeChange = useCallback((n: number) => {
    setPageSize(n);
    setPage(1);
  }, []);

  return {
    rows,
    loading,
    listError,
    page,
    setPage,
    pageSize,
    onPageSizeChange,
    total,
    fromUi,
    toUi,
    onRangeChange,
    mceList,
    selectedMceKey,
    onMceChange,
    searchInput,
    setSearchInput,
    refetch: load,
  };
}
