"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getExecutiveDashboard,
  getParentCategories,
  type ExecutiveDashboardItem,
  type ParentCategory,
} from "@/features/dashboard/services/dashboard.service";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import { getSmRanking } from "@/features/sm-rankings/services/sm-rankings.service";

export type TargetAchievementMetrics = {
  landing: number;
  ftdAchieved: number;
  mtdAchieved: number;
  target: number;
  lmtdAchieved: number;
  lymtdAchieved: number;
  percentAchieved: number;
  growthOverLmtd: number;
  growthOverLymtd: number;
  balanceToDo: number;
};

export type CategoryOption = {
  id: string;
  name: string;
};

export type DashboardInsightsUser = {
  externalId: string;
  userType: string;
  name: string;
};

export type SalesmanSelectOption = {
  value: string;
  label: string;
};

export type UseTargetAchievementInsightsResult = {
  metrics: TargetAchievementMetrics | null;
  categories: CategoryOption[];
  selectedCategoryId: string;
  setSelectedCategoryId: (id: string) => void;
  loading: boolean;
  error: string | null;
  yourRank: number | null;
  salesmanSelectOptions: SalesmanSelectOption[];
  selectedSalesmanExternalId: string | undefined;
  setSelectedSalesmanExternalId: (id: string) => void;
};

function safeNumber(value: unknown): number {
  if (typeof value === "number") return value;
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
}

/** Mirrors Angular `prepareData`: strip spaces and lowercase (e.g. Total → total, "Dairy Gold" → dairygold). */
function normalizeCategoryKey(name: string): string {
  return name.split(/\s+/).join("").toLowerCase();
}

function computeMetrics(
  item: ExecutiveDashboardItem | null,
  selectedCategory: CategoryOption | null,
): TargetAchievementMetrics | null {
  if (!item || !selectedCategory) return null;

  const suffix =
    selectedCategory.id === "all"
      ? normalizeCategoryKey("Total")
      : normalizeCategoryKey(selectedCategory.name);

  const target = safeNumber(item[`target${suffix}`]);
  const landing = safeNumber(item[`landing${suffix}`]);
  const ftdAchieved = safeNumber(item[`ftd${suffix}`]);
  const mtdAchieved = safeNumber(item[`achieve${suffix}`]);
  const lmtdAchieved = safeNumber(item[`lmtd${suffix}`]);
  const lymtdAchieved = safeNumber(item[`lymtd${suffix}`]);

  const percentAchieved = target > 0 ? (mtdAchieved / target) * 100 : 0;

  const growthOverLmtd =
    lmtdAchieved > 0 ? ((mtdAchieved - lmtdAchieved) / lmtdAchieved) * 100 : 0;

  const growthOverLymtd =
    lymtdAchieved > 0 ? ((mtdAchieved - lymtdAchieved) / lymtdAchieved) * 100 : 0;

  const balanceToDo = Math.max(target - mtdAchieved, 0);

  return {
    landing,
    ftdAchieved,
    mtdAchieved,
    target,
    lmtdAchieved,
    lymtdAchieved,
    percentAchieved,
    growthOverLmtd,
    growthOverLymtd,
    balanceToDo,
  };
}

export function useTargetAchievementInsights(
  user: DashboardInsightsUser | null | undefined,
): UseTargetAchievementInsightsResult {
  const [execItem, setExecItem] = useState<ExecutiveDashboardItem | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [salesmenList, setSalesmenList] = useState<SalesmanItem[]>([]);
  const [dashboardExternalId, setDashboardExternalId] = useState<string | undefined>(
    undefined,
  );
  const [yourRank, setYourRank] = useState<number | null>(null);

  useEffect(() => {
    if (!user?.externalId) {
      setDashboardExternalId(undefined);
      return;
    }
    setDashboardExternalId(user.externalId);
  }, [user?.externalId]);

  useEffect(() => {
    if (!user?.externalId) {
      setSalesmenList([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        if (user.userType === "ADMINHO") {
          const res = await getSalesmen();
          if (!cancelled) setSalesmenList(res?.body ?? []);
        } else {
          const res = await getAssociatedSalesmen(user.externalId);
          if (!cancelled) setSalesmenList(res?.body ?? []);
        }
      } catch {
        if (!cancelled) setSalesmenList([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.externalId, user?.userType]);

  const salesmanSelectOptions = useMemo((): SalesmanSelectOption[] => {
    if (!user) return [];
    const opts: SalesmanSelectOption[] = [];
    const seen = new Set<string>();
    if (user.userType === "ADMINHO") {
      opts.push({
        value: user.externalId,
        label: `${user.externalId} - ${user.name}`,
      });
      seen.add(user.externalId);
    }
    for (const s of salesmenList) {
      if (s.externalId && !seen.has(s.externalId)) {
        seen.add(s.externalId);
        opts.push({
          value: s.externalId,
          label: `${s.externalId} - ${s.name}`,
        });
      }
    }
    return opts;
  }, [user, salesmenList]);

  useEffect(() => {
    if (!user?.externalId || salesmanSelectOptions.length === 0) return;
    const ids = new Set(salesmanSelectOptions.map((o) => o.value));
    setDashboardExternalId((cur) => {
      if (cur && ids.has(cur)) return cur;
      if (ids.has(user.externalId)) return user.externalId;
      return salesmanSelectOptions[0]?.value;
    });
  }, [salesmanSelectOptions, user?.externalId]);

  useEffect(() => {
    if (
      !user?.externalId ||
      (user.userType !== "SALESMAN" && user.userType !== "SALESMANAGER")
    ) {
      setYourRank(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await getSmRanking({
          externalId: user.externalId,
          userType: user.userType,
        });
        const row = res?.body?.[0];
        const rank =
          row && typeof row.rank === "number" && !Number.isNaN(row.rank)
            ? row.rank
            : null;
        if (!cancelled) setYourRank(rank);
      } catch {
        if (!cancelled) setYourRank(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.externalId, user?.userType]);

  useEffect(() => {
    let cancelled = false;
    async function fetchAll() {
      if (!dashboardExternalId) {
        setExecItem(null);
        setCategories([]);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [execRes, catRes] = await Promise.all([
          getExecutiveDashboard(dashboardExternalId),
          getParentCategories(),
        ]);

        const item = execRes.body[0] ?? null;
        const categoryOptions: CategoryOption[] = [
          { id: "all", name: "All Categories" },
          ...catRes.body.map((c: ParentCategory) => ({
            id: c._id,
            name: c.name,
          })),
        ];

        if (!cancelled) {
          setExecItem(item);
          setCategories(categoryOptions);
        }
      } catch (_err) {
        if (!cancelled) {
          setError("Failed to load insights data.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchAll();

    return () => {
      cancelled = true;
    };
  }, [dashboardExternalId]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? categories[0] ?? null,
    [categories, selectedCategoryId],
  );

  const metrics = useMemo(
    () => computeMetrics(execItem, selectedCategory),
    [execItem, selectedCategory],
  );

  return {
    metrics,
    categories,
    selectedCategoryId,
    setSelectedCategoryId,
    loading,
    error,
    yourRank,
    salesmanSelectOptions,
    selectedSalesmanExternalId: dashboardExternalId,
    setSelectedSalesmanExternalId: setDashboardExternalId,
  };
}
