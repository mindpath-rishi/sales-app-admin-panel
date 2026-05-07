"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { RouteGuard } from "@/core/components/RouteGuard";
import { useAuth } from "@/core/hooks/useAuth";
import { navigationLoaderService } from "@/core/services/navigation-loader.service";
import { DashboardLayout } from "@/features/dashboard/components/DashboardLayout";
import { KpiCards } from "@/features/dashboard/components/KpiCards";
import { RecentOrdersTable } from "@/features/dashboard/components/RecentOrdersTable";
import { TargetAchievementInsights } from "@/features/dashboard/components/TargetAchievementInsights";
import { useTargetAchievementInsights } from "@/features/dashboard/hooks/useTargetAchievementInsights";
import type { UseDashboardStatsResult } from "@/features/dashboard/hooks/useDashboardStats";

const OrderTrendChart = dynamic(
  () =>
    import("@/features/dashboard/components/OrderTrendChart").then(
      (m) => m.OrderTrendChart,
    ),
  { ssr: false },
);

const CategoryDistributionChart = dynamic(
  () =>
    import("@/features/dashboard/components/CategoryDistributionChart").then(
      (m) => m.CategoryDistributionChart,
    ),
  { ssr: false },
);

const TopProductsChart = dynamic(
  () =>
    import("@/features/dashboard/components/TopProductsChart").then(
      (m) => m.TopProductsChart,
    ),
  { ssr: false },
);

export default function DashboardPage() {
  return (
    <RouteGuard>
      <DashboardLayout>
        {(stats: UseDashboardStatsResult) => <DashboardContent stats={stats} />}
      </DashboardLayout>
    </RouteGuard>
  );
}

type DashboardContentProps = {
  stats: UseDashboardStatsResult;
};

function DashboardContent({ stats }: DashboardContentProps) {
  const { stats: data, loading, error } = stats;
  const { user } = useAuth();
  const insights = useTargetAchievementInsights(
    user
      ? { externalId: user.externalId, userType: user.userType, name: user.name }
      : undefined,
  );
  const isInitialDashboardLoad = !data && loading;

  useEffect(() => {
    if (isInitialDashboardLoad) {
      navigationLoaderService.show();
      return;
    }

    navigationLoaderService.hide();
  }, [isInitialDashboardLoad]);

  if (isInitialDashboardLoad) return null;

  if (!data) {
    return (
      <div className="text-sm text-neutral-500 dark:text-neutral-400">
        No data available yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      <KpiCards kpis={data.kpis} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <OrderTrendChart orderTrend={data.orderTrend} />
        </div>
        <div className="min-w-0 lg:col-span-1">
          <CategoryDistributionChart data={data.categoryDistribution} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TargetAchievementInsights
          metrics={insights.metrics}
          categories={insights.categories}
          selectedCategoryId={insights.selectedCategoryId}
          onCategoryChange={insights.setSelectedCategoryId}
          loading={insights.loading}
          error={insights.error}
          yourRank={insights.yourRank}
          salesmanSelectOptions={insights.salesmanSelectOptions}
          selectedSalesmanExternalId={insights.selectedSalesmanExternalId}
          onSalesmanChange={insights.setSelectedSalesmanExternalId}
        />
        <TopProductsChart data={data.topProducts} />
      </div>

      <RecentOrdersTable data={data.recentOrders} loading={loading} />
    </div>
  );
}
