"use client";

import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { Button, Card, DatePicker, Select, Spin } from "antd";
import {
  listExecutivesByUserTypes,
  type ExecutiveListItem,
} from "@/features/reports/services/reports.service";
import {
  downloadActivityReport,
  fetchCapturedStockReport,
} from "@/features/reports/services/stockActivityReports.service";
import { toastService } from "@/core/services/toast.service";

const { RangePicker } = DatePicker;

export type StockCapturingReportType = "report" | "isActivityReport";

function buildFilename(base: string): string {
  const d = new Date();
  return `${base}-${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}.xlsx`;
}

type StockCapturingReportPageContentProps = {
  reportType: StockCapturingReportType;
};

export function StockCapturingReportPageContent({ reportType }: StockCapturingReportPageContentProps) {
  const isStockReport = reportType === "report";
  const title = isStockReport ? "Stock Capturing Reports" : "Activity Report";

  const [executives, setExecutives] = useState<ExecutiveListItem[]>([]);
  const [executivesLoading, setExecutivesLoading] = useState(false);
  const [externalId, setExternalId] = useState<string>("all");
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>(() => {
    const to = dayjs();
    const from = dayjs().subtract(10, "day");
    return [from, to];
  });
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isStockReport) return;
    let mounted = true;
    (async () => {
      try {
        setExecutivesLoading(true);
        const list = await listExecutivesByUserTypes(["SALESMAN", "SALESMANAGER"]);
        if (!mounted) return;
        setExecutives(list);
      } catch {
        toastService.error("Failed to load executives.");
      } finally {
        if (mounted) setExecutivesLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isStockReport]);

  const fdTd = useMemo(() => {
    const [from, to] = dateRange;
    return {
      fd: from.format("YYYY-MM-DD"),
      td: to.format("YYYY-MM-DD"),
    };
  }, [dateRange]);

  const executiveOptions = useMemo(
    () => [
      { value: "all", label: "All" },
      ...executives
        .filter((ex) => typeof ex.externalId === "string" && ex.externalId.length > 0)
        .map((ex) => ({
          value: ex.externalId as string,
          label: ex.name ?? ex.externalId ?? "—",
        })),
    ],
    [executives],
  );

  const onDownloadSheet = async () => {
    setDownloading(true);
    try {
      if (isStockReport) {
        const result = await fetchCapturedStockReport({
          externalId,
          fromDate: fdTd.fd,
          toDate: fdTd.td,
        });
        if (!result.ok) {
          toastService.error("Data not available.Please search for another date range.");
          return;
        }
        XLSX.writeFile(result.workbook, buildFilename("Stock_Capturing_Report"));
        return;
      }

      const result = await downloadActivityReport({
        startDate: fdTd.fd,
        endDate: fdTd.td,
      });
      if (!result.ok) {
        toastService.error("Data not available.Please search for another date range.");
        return;
      }
      XLSX.writeFile(result.workbook, buildFilename("Activity_report"));
    } catch (err) {
      console.error(err);
      toastService.error("An error occurred while fetching the report.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">{title}</h1>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]">
        <Spin spinning={isStockReport && executivesLoading}>
          <div className="mx-auto flex max-w-4xl flex-col gap-6 md:flex-row md:items-start">
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <label className="mb-1 block text-sm text-[var(--text-muted)]">Start / End date</label>
                <RangePicker
                  className="w-full max-w-md"
                  value={dateRange}
                  onChange={(range) => {
                    if (range?.[0] && range[1]) setDateRange([range[0], range[1]]);
                  }}
                  allowClear={false}
                />
              </div>

              {isStockReport && (
                <div>
                  <label className="mb-1 block text-sm text-[var(--text-muted)]">Salesman</label>
                  <Select
                    className="w-full max-w-md"
                    value={externalId}
                    options={executiveOptions}
                    onChange={(v) => setExternalId(String(v))}
                  />
                </div>
              )}

              <Button type="primary" block className="max-w-md" loading={downloading} onClick={onDownloadSheet}>
                Generate &amp; Download Sheet
              </Button>
            </div>
            <div className="hidden shrink-0 text-center md:block md:w-[200px]">
              <div
                className="mx-auto flex h-[120px] w-[120px] items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text-muted)]"
                aria-hidden
              >
                XLSX
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">Excel export</p>
            </div>
          </div>
        </Spin>
      </Card>
    </div>
  );
}
