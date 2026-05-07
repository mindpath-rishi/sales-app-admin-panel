"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, Card, DatePicker, Input, Pagination, Select, Table, message } from "antd";
import type { Dayjs } from "dayjs";
import { useAuth } from "@/core/providers/AuthProvider";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";
import {
  fetchInvoiceOrderGapExcel,
  fetchInvoiceOrderGapJson,
  invoiceGapDatesFromDayjsRange,
  type InvoiceOrderGapItem,
  type InvoiceOrderGapQuery,
} from "@/features/reports/services/invoiceOrderGap.service";

const { RangePicker } = DatePicker;
const DEFAULT_FILTER_TYPE: "invoiceDate" | "orderDate" = "invoiceDate";

export function InvoiceAgainstOrderReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";

  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [salesmenReady, setSalesmenReady] = useState(false);
  const [selectedSm, setSelectedSm] = useState<string>("all");
  const [filterType, setFilterType] = useState<"invoiceDate" | "orderDate">(DEFAULT_FILTER_TYPE);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>(() => {
    const to = dayjs();
    const from = dayjs().subtract(30, "day");
    return [from, to];
  });
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearchKey, setAppliedSearchKey] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [rows, setRows] = useState<InvoiceOrderGapItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const resolvedSalesmanCode = useMemo((): string | string[] | undefined => {
    if (isAdminHo) {
      if (selectedSm === "all") return undefined;
      const [externalId] = selectedSm.split("/");
      return externalId || undefined;
    }
    if (selectedSm === "all") {
      return salesmen.map((s) => s.externalId).filter(Boolean);
    }
    const [externalId] = selectedSm.split("/");
    return externalId || undefined;
  }, [isAdminHo, selectedSm, salesmen]);

  const dateIso = useMemo(
    () => invoiceGapDatesFromDayjsRange(dateRange[0], dateRange[1]),
    [dateRange],
  );

  useEffect(() => {
    let cancelled = false;
    setSalesmenReady(false);
    (async () => {
      try {
        setSalesmenLoading(true);
        if (isAdminHo) {
          const res = await getSalesmen();
          const list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
          if (!cancelled) setSalesmen(list);
        } else if (user?.externalId) {
          const res = await getAssociatedSalesmen(user.externalId);
          const list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
          if (!cancelled) setSalesmen(list);
        } else if (!cancelled) {
          setSalesmen([]);
        }
      } catch {
        if (!cancelled) setSalesmen([]);
        message.error("Failed to load salesmen.");
      } finally {
        if (!cancelled) {
          setSalesmenLoading(false);
          setSalesmenReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdminHo, user?.externalId]);

  const loadData = useCallback(async () => {
    if (!salesmenReady) return;

    if (
      !isAdminHo &&
      selectedSm === "all" &&
      (!resolvedSalesmanCode || (Array.isArray(resolvedSalesmanCode) && resolvedSalesmanCode.length === 0))
    ) {
      setRows([]);
      setTotal(0);
      setLastUpdatedAt(undefined);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const skip = page === 1 ? "0" : String((page - 1) * pageSize);
      const limit = String(pageSize);
      const query: InvoiceOrderGapQuery = {
        skip,
        limit,
        ...dateIso,
        filterType,
        searchKey: appliedSearchKey,
      };
      const sc = resolvedSalesmanCode;
      if (sc !== undefined) {
        query.salesmanCode = sc;
      }
      const res = await fetchInvoiceOrderGapJson(query);
      setRows(res.rows);
      setTotal(res.total);
      setLastUpdatedAt(res.lastUpdatedAt);
    } catch {
      message.error("Failed to load report data.");
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    salesmenReady,
    page,
    pageSize,
    dateIso,
    filterType,
    appliedSearchKey,
    resolvedSalesmanCode,
    isAdminHo,
    selectedSm,
  ]);

  useEffect(() => {
    setPage(1);
  }, [filterType, dateRange, resolvedSalesmanCode, appliedSearchKey, selectedSm, isAdminHo, salesmen]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = async () => {
    if (!rows.length) return;
    if (
      !isAdminHo &&
      selectedSm === "all" &&
      (!resolvedSalesmanCode || (Array.isArray(resolvedSalesmanCode) && resolvedSalesmanCode.length === 0))
    ) {
      message.warning("No salesmen available to export.");
      return;
    }
    try {
      setExporting(true);
      const excelQuery: Omit<InvoiceOrderGapQuery, "isRequestForFile"> = {
        skip: "0",
        limit: "2000",
        ...dateIso,
        filterType,
        searchKey: appliedSearchKey,
      };
      const sc = resolvedSalesmanCode;
      if (sc !== undefined) {
        excelQuery.salesmanCode = sc;
      }
      const workbook = await fetchInvoiceOrderGapExcel(excelQuery);
      if (workbook == null) {
        message.error("No data available for export.");
        return;
      }
      const XLSX = await import("xlsx");
      XLSX.writeFile(workbook as import("xlsx").WorkBook, "Invoice_Against_Order_Report.xlsx");
    } catch {
      message.error("Failed to export.");
    } finally {
      setExporting(false);
    }
  };

  const formattedLastUpdated =
    lastUpdatedAt && dayjs(lastUpdatedAt).isValid()
      ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm")
      : lastUpdatedAt
        ? String(lastUpdatedAt)
        : "";

  const columns = useMemo(() => {
    return [
      { title: "Order Number", dataIndex: "orderNumber", key: "orderNumber", render: (v: unknown) => String(v ?? "") },
      {
        title: "Customer Name",
        dataIndex: "customerName",
        key: "customerName",
        render: (_: unknown, r: InvoiceOrderGapItem) => `${r.customerName ?? "NA"} [${r.customerCode ?? "NA"}]`,
      },
      {
        title: "Product Name",
        key: "productName",
        render: (_: unknown, r: InvoiceOrderGapItem) => `${r.productName ?? "NA"} [${r.productCode ?? "NA"}]`,
      },
      { title: "Invoice Date", dataIndex: "invoiceDate", key: "invoiceDate" },
      { title: "Order Date", dataIndex: "orderDate", key: "orderDate" },
      {
        title: "Order Cases",
        dataIndex: "orderCases",
        key: "orderCases",
        align: "right" as const,
        render: (v: unknown) => formatNumberUS2(v),
      },
      {
        title: "Billed Cases",
        dataIndex: "billedCases",
        key: "billedCases",
        align: "right" as const,
        render: (v: unknown) => formatNumberUS2(v),
      },
      {
        title: "Gap",
        dataIndex: "gap",
        key: "gap",
        align: "right" as const,
        render: (v: unknown) => formatNumberUS2(v),
      },
      {
        title: "Tonnage",
        dataIndex: "tonnage",
        key: "tonnage",
        align: "right" as const,
        render: (v: unknown) => {
          const n = typeof v === "number" ? v : Number(v);
          return Number.isFinite(n) ? formatNumberUS2(n) : "NA";
        },
      },
    ];
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Invoice Against Order</h1>
          {formattedLastUpdated ? (
            <div className="mt-1 text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-muted)]">LastUpdated:</span> {formattedLastUpdated}
            </div>
          ) : null}
        </div>
        <Button type="primary" onClick={handleExport} disabled={!rows.length || exporting} loading={exporting}>
          Export
        </Button>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 16 } }}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input.Search
              placeholder="Search Customer by name"
              value={searchInput}
              onChange={(e) => {
                const v = e.target.value;
                setSearchInput(v);
                if (v === "" && appliedSearchKey !== undefined) {
                  setPage(1);
                  setAppliedSearchKey(undefined);
                }
              }}
              onSearch={(v) => {
                setPage(1);
                setAppliedSearchKey(v || undefined);
              }}
              allowClear
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              placeholder="Choose Salesman"
              value={selectedSm}
              loading={salesmenLoading}
              onChange={(v) => {
                setPage(1);
                setSelectedSm(v);
              }}
              options={[
                { value: "all", label: "All Salesman" },
                ...salesmen.map((s) => ({ value: `${s.externalId}/${s.name}`, label: s.name })),
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              className="w-full"
              value={filterType}
              onChange={(v) => {
                setPage(1);
                setFilterType(v);
              }}
              options={[
                { value: "invoiceDate", label: "Invoice Date" },
                { value: "orderDate", label: "Order Date" },
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              value={pageSize}
              onChange={(v) => {
                setPage(1);
                setPageSize(v);
              }}
              options={[
                { value: 10, label: "10 rows" },
                { value: 20, label: "20 rows" },
                { value: 50, label: "50 rows" },
                { value: 100, label: "100 rows" },
              ]}
            />
          </div>

          <div className="md:col-span-12">
            <RangePicker
              className="w-full"
              value={dateRange}
              onChange={(val) => {
                if (!val?.[0] || !val?.[1]) return;
                setPage(1);
                setDateRange([val[0], val[1]]);
              }}
            />
          </div>
        </div>
      </Card>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 0 } }}>
        <Table
          rowKey={(r) => `${String(r.orderNumber ?? "")}-${String(r.customerName ?? "")}-${String(r.productName ?? "")}-${String(r.productCode ?? "")}`}
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          locale={{ emptyText: loading ? "Data Loading..." : "No Data Available" }}
        />
      </Card>

      {total > 0 && (
        <div className="flex justify-center">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            onChange={(p) => setPage(p)}
            showSizeChanger={false}
            hideOnSinglePage
          />
        </div>
      )}
    </div>
  );
}
