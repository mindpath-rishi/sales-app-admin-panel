"use client";

import { useState } from "react";
import { Line } from "@ant-design/plots";
import { useTheme } from "@/core/hooks/useTheme";
import type { TopProductItem } from "@/features/dashboard/services/dashboard.service";

type TopProductsChartProps = {
  data: TopProductItem[];
};

type Metric = "sales" | "quantity";

export function TopProductsChart({ data }: TopProductsChartProps) {
  const hasData = data.length > 0;
  const [selectedMetric, setSelectedMetric] = useState<Metric>("sales");
  const { theme } = useTheme();

  const chartData = hasData
    ? data.map((item) => ({
        productCode: item.productCode ?? item.code ?? item.productId,
        value: selectedMetric === "sales" ? item.sales : item.quantity,
        productName: item.productName ?? item.name ?? item.productId,
      }))
    : [];

  const plotTheme =
    theme === "dark"
      ? { type: "classicDark", styleSheet: { backgroundColor: "transparent" } }
      : { type: "classic", styleSheet: { backgroundColor: "transparent" } };

  const config = {
    data: chartData,
    xField: "productCode",
    yField: "value",
    height: 220,
    padding: [8, 24, 32, 80] as const,
    point: {
      shapeField: "square",
      sizeField: 4,
      style: {
        fill: "#EBCC8E",
        stroke: "#EBCC8E",
      },
    },
    style: {
      lineWidth: 2,
      stroke: "#EBCC8E",
    },
    tooltip: {
      title: (d: { productName: string }) => d.productName,
      items: ["value"],
    },
    xAxis: {
      label: {
        autoHide: true,
        autoRotate: false,
      },
    },
    theme: plotTheme,
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Top Products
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
        </div>
      </div>
      {hasData && chartData.length > 0 ? (
        <Line {...config} />
      ) : (
        <div className="flex h-40 items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
          No data for this period.
        </div>
      )}
    </div>
  );
}
