"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { Button, Card, DatePicker, Select, Spin } from "antd";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { fetchAuditReportExcel } from "@/features/reports/services/auditReport.service";
import { toastService } from "@/core/services/toast.service";

const { RangePicker } = DatePicker;

function triggerXlsxDownload(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AuditReportPageContent() {
  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [selectedSm, setSelectedSm] = useState<string>("all");
  const [isInvoiceCorrected, setIsInvoiceCorrected] = useState<string>("all");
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
        setSalesmenLoading(true);
        const res = await getSalesmen();
        const list = res?.body ?? [];
        const filtered = list.filter((s) => s.userType !== "PRICEEXECUTIVE");
        if (!mounted) return;
        setSalesmen(filtered);
      } catch {
        toastService.error("Failed to load salesmen.");
      } finally {
        if (mounted) setSalesmenLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const queryParams = useMemo(() => {
    const [from, to] = dateRange;
    const fromDate = from.startOf("day").toISOString();
    const toDate = to.startOf("day").add(1, "day").toISOString();
    const smCode = selectedSm === "all" ? undefined : selectedSm;
    const isInvoiceCorrect =
      isInvoiceCorrected === "all"
        ? undefined
        : (isInvoiceCorrected as "YES" | "NO");
    return { fromDate, toDate, smCode, isInvoiceCorrect };
  }, [dateRange, selectedSm, isInvoiceCorrected]);

  const downloadAuditReport = async () => {
    setDownloading(true);
    try {
      const buffer = await fetchAuditReportExcel(queryParams);
      const filename = `AUDIT-REPORT-${dayjs().format("YYYY-MM-DD")}.xlsx`;
      triggerXlsxDownload(buffer, filename);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        toastService.error("No Data Found");
      } else {
        toastService.error("An error occurred while fetching the report");
      }
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const salesmanOptions = useMemo(
    () =>
      salesmen
        .filter((s) => typeof s.externalId === "string" && s.externalId.length > 0)
        .map((s) => ({
          value: s.externalId as string,
          label: s.name ?? s.externalId ?? "—",
        })),
    [salesmen],
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Audit Report</h1>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]">
        <Spin spinning={salesmenLoading}>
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
                value={selectedSm}
                onChange={setSelectedSm}
                options={[{ value: "all", label: "All" }, ...salesmanOptions]}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-[var(--text-muted)]">
                Is Invoice Corrected
              </label>
              <Select
                className="w-full"
                placeholder="Choose Value"
                value={isInvoiceCorrected}
                onChange={setIsInvoiceCorrected}
                options={[
                  { value: "all", label: "All" },
                  { value: "YES", label: "Yes" },
                  { value: "NO", label: "No" },
                ]}
              />
            </div>

            <Button type="primary" block loading={downloading} onClick={downloadAuditReport}>
              Generate &amp; Download Sheet
            </Button>
          </div>
        </Spin>
      </Card>
    </div>
  );
}
