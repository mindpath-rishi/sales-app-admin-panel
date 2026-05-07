"use client";

import { useState } from "react";
import { Line } from "@ant-design/plots";
import { useTheme } from "@/core/hooks/useTheme";
import type { OrderTrend } from "@/features/dashboard/services/dashboard.service";

type OrderTrendChartProps = {
  orderTrend: OrderTrend;
};

type Metric = "sales" | "orders";

export function OrderTrendChart({ orderTrend }: OrderTrendChartProps) {
  const hasData = orderTrend.points.length > 0;
  const [selectedMetric, setSelectedMetric] = useState<Metric>("sales");
  const { theme } = useTheme();

  const chartData = hasData
    ? orderTrend.points.map((point) => ({
        date: point.date,
        value: selectedMetric === "sales" ? point.sales : point.orderCount,
      }))
    : [];

  const plotTheme =
    theme === "dark"
      ? { type: "classicDark", styleSheet: { backgroundColor: "transparent" } }
      : { type: "classic", styleSheet: { backgroundColor: "transparent" } };

  const config = {
    data: chartData,
    xField: "date",
    yField: "value",
    smooth: true,
    height: 260,
    color: "#EBCC8E",
    point: {
      shapeField: "circle",
      sizeField: 4,
      style: {
        fill: "#EBCC8E",
        stroke: "#EBCC8E",
      },
    },
    interaction: {
      tooltip: {
        marker: false,
      },
    },
    style: {
      lineWidth: 2,
      stroke: "#EBCC8E",
    },
    areaStyle: () => ({
      fill: "l(270) 0:#EBCC8E00 1:#EBCC8E26",
    }),
    tooltip: {
      title: (d: { date: string }) => d.date,
      items: [
        (d: { value: number }) => ({
          name: selectedMetric === "sales" ? "Sales" : "Orders",
          value: d.value,
        }),
      ],
    },
    theme: plotTheme,
  };

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Order Trend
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
            onClick={() => setSelectedMetric("orders")}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              selectedMetric === "orders"
                ? "bg-[var(--brand)] text-[#1A1714] font-semibold shadow-[0_1px_4px_rgba(221,177,53,0.4)]"
                : "bg-transparent text-[var(--text-muted)] hover:bg-[var(--brand-muted)] hover:text-[var(--brand)]"
            }`}
          >
            Orders
          </button>
        </div>
      </div>
      {hasData ? (
        <Line {...config} />
      ) : (
        <div className="flex h-40 items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
          No data for this period.
        </div>
      )}
    </div>
  );
}
