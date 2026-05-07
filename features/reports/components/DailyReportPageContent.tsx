"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Modal,
  Pagination,
  Select,
  Spin,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { FileExcelOutlined } from "@ant-design/icons";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import {
  fetchDailyReportExcel,
  fetchDailyReportJson,
  type DailyReportRow,
} from "@/features/reports/services/dailyReport.service";
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const EXCEL_EXPORT_LIMIT = 5000;

/** Same list as Angular `daily-report.component.ts` */
export const DAILY_REPORT_CHANNELS = [
  "COMPOUND SUPERMARKETS",
  "DONATIONS",
  "EXPORT TRADE",
  "FORMAL TRADE",
  "FOOT SOLDIER",
  "HUB",
  "INSTITUTIONAL",
  "INTER COMPANY/OTHER",
  "MINI RETAILERS",
  "PHARMACY",
  "SEMI WHOLESALER",
  "SUNDRY",
  "SUPERMARKETS",
  "TK-WN B2C",
  "VAN SALES",
  "WHOLESALERS",
] as const;

function downloadXlsx(buffer: ArrayBuffer, filename: string) {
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

export function DailyReportPageContent() {
  const { user } = useAuth();
  const isAdmin = user?.userType === "ADMINHO";

  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);

  const [externalId, setExternalId] = useState<string>("");
  const [channel, setChannel] = useState<string>("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const [startDate, setStartDate] = useState<Dayjs>(() => dayjs());
  const [endDate, setEndDate] = useState<Dayjs>(() => dayjs());

  const [rows, setRows] = useState<DailyReportRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<DailyReportRow | null>(null);

  const endMaxFromStart = useMemo(() => startDate.add(91, "day").endOf("day"), [startDate]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setSalesmenLoading(true);
        const res = await getSalesmen();
        if (!mounted) return;
        setSalesmen(Array.isArray(res.body) ? res.body : []);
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

  const loadReport = useCallback(async () => {
    const startStr = startDate.format("YYYY-MM-DD");
    const endStr = endDate.format("YYYY-MM-DD");
    if (startStr > endStr) {
      toastService.error("Start date should not be greater than end date.");
      return;
    }

    setLoading(true);
    try {
      const skip = (page - 1) * pageSize;
      const { rows: data, total: t } = await fetchDailyReportJson({
        skip,
        limit: pageSize,
        startDate: startStr,
        endDate: endStr,
        responseType: "JSON",
        externalId: externalId || undefined,
        channel: channel || undefined,
      });
      setRows(data);
      setTotal(t);
    } catch {
      setRows([]);
      setTotal(0);
      toastService.error("Failed to load daily report.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, startDate, endDate, externalId, channel]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadReport();
  }, [isAdmin, loadReport]);

  const onDatesChange = (nextStart: Dayjs | null, nextEnd: Dayjs | null) => {
    let s = nextStart ?? startDate;
    let e = nextEnd ?? endDate;
    if (e.isBefore(s, "day")) {
      toastService.error("Start date should not be greater than end date.");
      return;
    }
    if (e.isAfter(s.add(91, "day"), "day")) {
      toastService.error("Date range should not be greater than 92 days.");
      return;
    }
    setStartDate(s);
    setEndDate(e);
    setPage(1);
  };

  const handleStartChange = (d: Dayjs | null) => {
    if (!d) return;
    let e = endDate;
    if (e.isBefore(d, "day")) e = d;
    if (e.isAfter(d.add(91, "day"), "day")) e = d.add(91, "day");
    onDatesChange(d, e);
  };

  const handleEndChange = (d: Dayjs | null) => {
    if (!d) return;
    if (d.isBefore(startDate, "day")) {
      toastService.error("Start date should not be greater than end date.");
      return;
    }
    if (d.isAfter(startDate.add(91, "day"), "day")) {
      toastService.error("Date range should not be greater than 92 days.");
      return;
    }
    onDatesChange(startDate, d);
  };

  const disabledEndDate = (current: Dayjs) => {
    if (!current) return true;
    const min = startDate.startOf("day");
    const max = endMaxFromStart;
    return current.isBefore(min, "day") || current.isAfter(max, "day");
  };

  const handleExport = async () => {
    const startStr = startDate.format("YYYY-MM-DD");
    const endStr = endDate.format("YYYY-MM-DD");
    if (startStr > endStr) {
      toastService.error("Start date should not be greater than end date.");
      return;
    }
    setExporting(true);
    try {
      const buffer = await fetchDailyReportExcel({
        skip: 0,
        limit: EXCEL_EXPORT_LIMIT,
        startDate: startStr,
        endDate: endStr,
        externalId: externalId || undefined,
        channel: channel || undefined,
      });
      downloadXlsx(buffer, `daily_report-${Date.now()}.xlsx`);
    } catch {
      toastService.error("Export failed or no data.");
    } finally {
      setExporting(false);
    }
  };

  const openSalesModal = (row: DailyReportRow) => {
    setSelectedRow(row);
    setModalOpen(true);
  };

  const columns: ColumnsType<DailyReportRow> = [
    { title: "Date", dataIndex: "createdAt", key: "createdAt", width: 120 },
    { title: "Salesman Name", dataIndex: "name", key: "name", width: 140 },
    { title: "Channel", dataIndex: "channel", key: "channel", width: 160 },
    { title: "Market Name", dataIndex: "marketName", key: "marketName", width: 140 },
    { title: "Objective", dataIndex: "objective", key: "objective", ellipsis: true },
    { title: "Total Calls", dataIndex: "totalCall", key: "totalCall", width: 100 },
    { title: "Order Recieved", dataIndex: "orderReceived", key: "orderReceived", width: 120 },
    { title: "Collection FTD", dataIndex: "collectionFTD", key: "collectionFTD", width: 120 },
    {
      title: "Competition Information",
      dataIndex: "competitionInfo",
      key: "competitionInfo",
      ellipsis: true,
    },
    { title: "Observation", dataIndex: "observation", key: "observation", ellipsis: true },
    {
      title: "Sales",
      key: "sales",
      width: 90,
      render: (_: unknown, record) => (
        <Button size="small" onClick={() => openSalesModal(record)}>
          VIEW
        </Button>
      ),
    },
  ];

  if (!isAdmin) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Daily Report</h1>
        <Alert
          type="warning"
          showIcon
          message="This report is only available to administrator users."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Daily Report</h1>
        <Button
          type="primary"
          icon={<FileExcelOutlined />}
          disabled={!rows.length || exporting}
          loading={exporting}
          onClick={() => void handleExport()}
        >
          Export Excel
        </Button>
      </div>

      <Card className="border-neutral-200 dark:border-neutral-800">
        <Spin spinning={salesmenLoading}>
          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-sm text-neutral-600 dark:text-neutral-400">
                  Salesman
                </label>
                <Select
                  className="w-full min-w-[180px]"
                  placeholder="Choose Salesman"
                  value={externalId === "" ? undefined : externalId}
                  allowClear
                  onClear={() => {
                    setExternalId("");
                    setPage(1);
                  }}
                  onChange={(v) => {
                    setExternalId(typeof v === "string" ? v : "");
                    setPage(1);
                  }}
                  options={salesmen
                    .filter((s) => s.externalId)
                    .map((s) => ({
                      value: s.externalId as string,
                      label: s.name ?? String(s.externalId),
                    }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-neutral-600 dark:text-neutral-400">
                  Channel
                </label>
                <Select
                  className="w-full min-w-[180px]"
                  placeholder="All Channel"
                  value={channel === "" ? undefined : channel}
                  allowClear
                  onClear={() => {
                    setChannel("");
                    setPage(1);
                  }}
                  onChange={(v) => {
                    setChannel(typeof v === "string" ? v : "");
                    setPage(1);
                  }}
                  options={DAILY_REPORT_CHANNELS.map((c) => ({ value: c, label: c }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-neutral-600 dark:text-neutral-400">
                  Rows per page
                </label>
                <Select
                  className="w-full"
                  value={pageSize}
                  onChange={(v) => {
                    setPageSize(v);
                    setPage(1);
                  }}
                  options={PAGE_SIZE_OPTIONS.map((n) => ({
                    value: n,
                    label: `${n} rows`,
                  }))}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <label className="mb-1 block text-sm text-neutral-600 dark:text-neutral-400">
                    Start Date
                  </label>
                  <DatePicker
                    className="w-[150px]"
                    value={startDate}
                    onChange={(d) => d && handleStartChange(d)}
                    format="YYYY-MM-DD"
                    maxDate={dayjs()}
                    disabledDate={(c) => !!c && c.isAfter(dayjs(), "day")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-neutral-600 dark:text-neutral-400">
                    End Date
                  </label>
                  <DatePicker
                    className="w-[150px]"
                    value={endDate}
                    onChange={(d) => d && handleEndChange(d)}
                    format="YYYY-MM-DD"
                    disabledDate={disabledEndDate}
                    title="Date range should not be more than 1 month"
                  />
                </div>
              </div>
            </div>
          </div>
        </Spin>
      </Card>

      <Card className="border-neutral-200 dark:border-neutral-800">
        <Spin spinning={loading}>
          <Table<DailyReportRow>
            size="small"
            rowKey={(r, i) =>
              `${String(r.createdAt ?? "")}-${String(r.name ?? "")}-${i}`
            }
            columns={columns}
            dataSource={rows}
            pagination={false}
            locale={{ emptyText: "No Record Found!" }}
            scroll={{ x: "max-content" }}
          />
          {total > 0 && (
            <div className="mt-4 flex justify-center">
              <Pagination
                current={page}
                pageSize={pageSize}
                total={total}
                showSizeChanger={false}
                onChange={(p) => setPage(p)}
              />
            </div>
          )}
        </Spin>
      </Card>

      <Modal
        title="Sales detail"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={720}
        destroyOnClose
      >
        <Table
          size="small"
          pagination={false}
          columns={[
            { title: "FTD (Tonnage)", dataIndex: "ftd", key: "ftd" },
            { title: "MTD (Tonnage)", dataIndex: "mtd", key: "mtd" },
            { title: "Total Outstanding", dataIndex: "totalOutstanding", key: "totalOutstanding" },
            {
              title: "Outstanding > 21",
              dataIndex: "outstandingGraterThanTwentyOneDays",
              key: "outstandingGraterThanTwentyOneDays",
            },
          ]}
          dataSource={selectedRow ? [selectedRow] : []}
          rowKey={() => "detail"}
        />
      </Modal>
    </div>
  );
}
