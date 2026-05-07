"use client";

import { useState } from "react";
import { Pie } from "@ant-design/plots";
import { useTheme } from "@/core/hooks/useTheme";
import type { CategoryDistributionItem } from "@/features/dashboard/services/dashboard.service";

type CategoryDistributionChartProps = {
  data: CategoryDistributionItem[];
};

type Metric = "sales" | "quantity" | "percentage";

export function CategoryDistributionChart({
  data,
}: CategoryDistributionChartProps) {
  const hasData = data.length > 0;
  const [selectedMetric, setSelectedMetric] = useState<Metric>("sales");
  const { theme } = useTheme();

  const angleField =
    selectedMetric === "sales"
      ? "sales"
      : selectedMetric === "quantity"
        ? "quantity"
        : "percentage";

  const plotTheme =
    theme === "dark"
      ? { type: "classicDark", styleSheet: { backgroundColor: "transparent" } }
      : { type: "classic", styleSheet: { backgroundColor: "transparent" } };

  const config = {
    data,
    angleField,
    colorField: "label",
    legend: { position: "bottom" as const },
    innerRadius: 0.6,
    height: 260,
    tooltip: {
      title: (item: { label: string }) => item.label,
      items: [selectedMetric],
    },
    theme: plotTheme,
  };

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Category Distribution
        </h2>
        <div className="inline-flex rounded-lg bg-[var(--surface-2)] p-[3px] text-xs">
          <button
            type="button"
            onClick={() => setSelectedMetric("sales")}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              selectedMetric === "sales"
                ? "bg-[var(--brand)] text-[#1A1714] font-semibold shadow-[0_1px_4px_rgba(221,177,53,0.4)]"
                : "bg-transparent text-[var(--text-muted)] hover:bg-[var(--brand-muted)] hover:text-[var(--brand)]"
            }`}
          >
            Sales
          </button>
          <button
            type="button"
            onClick={() => setSelectedMetric("quantity")}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              selectedMetric === "quantity"
                ? "bg-[var(--brand)] text-[#1A1714] font-semibold shadow-[0_1px_4px_rgba(221,177,53,0.4)]"
                : "bg-transparent text-[var(--text-muted)] hover:bg-[var(--brand-muted)] hover:text-[var(--brand)]"
            }`}
          >
            Quantity
          </button>
          <button
            type="button"
            onClick={() => setSelectedMetric("percentage")}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              selectedMetric === "percentage"
                ? "bg-[var(--brand)] text-[#1A1714] font-semibold shadow-[0_1px_4px_rgba(221,177,53,0.4)]"
                : "bg-transparent text-[var(--text-muted)] hover:bg-[var(--brand-muted)] hover:text-[var(--brand)]"
            }`}
          >
            Percentage
          </button>
        </div>
      </div>
      {hasData ? (
        <Pie {...config} />
      ) : (
        <div className="flex h-40 items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
          No data for this period.
        </div>
      )}
    </div>
  );
}
