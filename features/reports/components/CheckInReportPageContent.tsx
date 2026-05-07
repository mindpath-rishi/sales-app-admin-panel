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
import { fetchCheckInReportWorkbook } from "@/features/reports/services/checkInReport.service";
import { toastService } from "@/core/services/toast.service";

const { RangePicker } = DatePicker;

export function CheckInReportPageContent() {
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
  }, []);

  const queryParams = useMemo(() => {
    const [from, to] = dateRange;
    return {
      externalId,
      fromDate: from.format("YYYY-MM-DD"),
      toDate: to.format("YYYY-MM-DD"),
      requestFile: true as const,
    };
  }, [dateRange, externalId]);

  const executiveOptions = useMemo(
    () =>
      executives
        .filter((ex) => typeof ex.externalId === "string" && ex.externalId.length > 0)
        .map((ex) => ({
          value: ex.externalId as string,
          label: ex.name ?? ex.externalId ?? "—",
        })),
    [executives],
  );

  const onDownloadSheet = async () => {
    setDownloading(true);
    try {
      const result = await fetchCheckInReportWorkbook(queryParams);
      if (!result.ok) {
        if (result.reason === "no_data") {
          toastService.error("No data found on server!");
        } else {
          toastService.error("Invalid report data from server.");
        }
        return;
      }
      XLSX.writeFile(result.workbook, "Check_In_Report.xlsx");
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
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Check In Reports</h1>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]">
        <Spin spinning={executivesLoading}>
          <div className="mx-auto max-w-xl space-y-4">
            <div>
              <label className="mb-1 block text-sm text-[var(--text-muted)]">Date range</label>
              <RangePicker
                className="w-full"
                value={dateRange}
                onChange={(v) => {
                  if (v?.[0] && v[1]) setDateRange([v[0], v[1]]);
                }}
                format="YYYY-MM-DD"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-[var(--text-muted)]">Salesman</label>
              <Select
                className="w-full"
                placeholder="Choose Salesman"
                value={externalId}
                onChange={setExternalId}
                options={[{ value: "all", label: "All" }, ...executiveOptions]}
              />
            </div>

            <Button type="primary" block loading={downloading} onClick={onDownloadSheet}>
              Generate &amp; Download Sheet
            </Button>
          </div>
        </Spin>
      </Card>
    </div>
  );
}
