"use client";

import { Select, Spin } from "antd";
import type {
  CategoryOption,
  SalesmanSelectOption,
  TargetAchievementMetrics,
} from "@/features/dashboard/hooks/useTargetAchievementInsights";

type TargetAchievementInsightsProps = {
  metrics: TargetAchievementMetrics | null;
  categories: CategoryOption[];
  selectedCategoryId: string;
  onCategoryChange: (id: string) => void;
  loading: boolean;
  error: string | null;
  yourRank: number | null;
  salesmanSelectOptions: SalesmanSelectOption[];
  selectedSalesmanExternalId: string | undefined;
  onSalesmanChange: (externalId: string) => void;
};

/** Angular dashboard uses `number: '1.0-0'` for quantity and percent fields in the template. */
function formatInt(value: number) {
  if (!Number.isFinite(value)) return "0";
  return Math.round(value).toLocaleString("en-US");
}

function signedPctClass(value: number) {
  if (value > 0) return "text-[var(--positive)]";
  if (value < 0) return "text-[var(--negative)]";
  return "text-[var(--text-primary)]";
}

export function TargetAchievementInsights({
  metrics,
  categories,
  selectedCategoryId,
  onCategoryChange,
  loading,
  error,
  yourRank,
  salesmanSelectOptions,
  selectedSalesmanExternalId,
  onSalesmanChange,
}: TargetAchievementInsightsProps) {
  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  const showRank = yourRank !== null;

  const cellClass =
    "rounded-lg border border-neutral-100 bg-neutral-50/80 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-950/40";
  const labelClass = "text-[11px] font-medium text-neutral-500 dark:text-neutral-400";
  const valueClass =
    "mt-0.5 text-base font-semibold text-neutral-900 dark:text-neutral-100 md:text-lg";

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--brand)]">
            Insights
          </div>
          <div className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
            Target vs Achievement
          </div>
          {showRank && (
            <div className="mt-1 text-[11px] text-neutral-600 dark:text-neutral-400">
              Your Rank: {formatInt(Number(yourRank))}
            </div>
          )}
        </div>
        {salesmanSelectOptions.length > 0 && (
          <Select
            size="small"
            className="min-w-[200px] lg:min-w-[220px]"
            placeholder="Choose a Salesman"
            value={selectedSalesmanExternalId}
            options={salesmanSelectOptions}
            onChange={(v) => onSalesmanChange(String(v))}
            showSearch
            optionFilterProp="label"
          />
        )}
        <Select
          size="small"
          className="min-w-[160px]"
          value={selectedCategoryId}
          options={categoryOptions}
          onChange={onCategoryChange}
        />
      </div>

      {loading && (
        <div className="flex h-24 items-center justify-center">
          <Spin size="small" />
        </div>
      )}

      {!loading && error && (
        <div className="text-xs text-rose-600 dark:text-rose-400">{error}</div>
      )}

      {!loading && !error && metrics && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            <div className={cellClass}>
              <div className={labelClass}>Landing</div>
              <div className={`${valueClass} text-[var(--brand)]`}>
                {formatInt(metrics.landing)}
              </div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>Target</div>
              <div className={valueClass}>{formatInt(metrics.target)}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            <div className={cellClass}>
              <div className={labelClass}>FTD Achieved</div>
              <div className={`${valueClass} text-[var(--brand)]`}>
                {formatInt(metrics.ftdAchieved)}
              </div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>Balance To Do</div>
              <div className={valueClass}>{formatInt(metrics.balanceToDo)}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
            <div className={cellClass}>
              <div className={labelClass}>MTD Achieved</div>
              <div className={`${valueClass} text-[var(--brand)]`}>
                {formatInt(metrics.mtdAchieved)}
              </div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>LMTD Achived</div>
              <div className={valueClass}>{formatInt(metrics.lmtdAchieved)}</div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>LYMTD Achived</div>
              <div className={valueClass}>{formatInt(metrics.lymtdAchieved)}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
            <div className={cellClass}>
              <div className={labelClass}>% Achieved</div>
              <div className={`${valueClass} ${signedPctClass(metrics.percentAchieved)}`}>
                {formatInt(metrics.percentAchieved)}%
              </div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>% Growth over LMTD</div>
              <div className={`${valueClass} ${signedPctClass(metrics.growthOverLmtd)}`}>
                {formatInt(metrics.growthOverLmtd)}%
              </div>
            </div>
            <div className={cellClass}>
              <div className={labelClass}>% Growth over LYMTD</div>
              <div className={`${valueClass} ${signedPctClass(metrics.growthOverLymtd)}`}>
                {formatInt(metrics.growthOverLymtd)}%
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && !metrics && (
        <div className="text-xs text-neutral-500 dark:text-neutral-400">
          No insights available.
        </div>
      )}
    </div>
  );
}
