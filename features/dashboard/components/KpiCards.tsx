"use client";

import {
  type DashboardKpis,
  type KpiValue,
} from "@/features/dashboard/services/dashboard.service";
import { formatNumberUS2, formatPercentUS2 } from "@/shared/utils/numberFormat";

type KpiCardsProps = {
  kpis: DashboardKpis;
};

type KpiConfig = {
  key: keyof DashboardKpis;
  label: string;
};

const KPI_CONFIG: KpiConfig[] = [
  { key: "totalSales", label: "Total Sales" },
  { key: "totalOrders", label: "Total Orders" },
  { key: "totalQuantity", label: "Total Quantity" },
  { key: "avgOrderValue", label: "Avg. Order Value" },
];

function formatValue(value: number) {
  if (Number.isNaN(value)) return "-";
  return formatNumberUS2(value);
}

function GrowthBadge({ kpi }: { kpi: KpiValue }) {
  if (kpi.growthPct == null) return null;
  const isPositive = kpi.growthPct > 0;
  const stateClass = isPositive
    ? "growth-badge growth-badge-positive"
    : "growth-badge growth-badge-negative";
  const sign = isPositive ? "+" : "";

  return (
    <span
      className={`${stateClass} inline-flex items-center px-2 py-0.5 text-xs font-medium`}
    >
      {sign}
      {formatPercentUS2(kpi.growthPct)}
    </span>
  );
}

export function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <div className="kpi-grid grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {KPI_CONFIG.map(({ key, label }) => {
        const kpi = kpis[key];

        return (
          <div
            key={key}
            className="kpi-card rounded-xl border p-4 shadow-sm"
          >
            <div className="mb-2 text-sm font-medium text-neutral-500 dark:text-neutral-400">
              {label}
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
                {formatValue(kpi.value)}
              </div>
              <GrowthBadge kpi={kpi} />
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
              Prev: {formatValue(kpi.previous)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
