"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";
import { Button, Card, Input, Select, Space, Table, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useAuth } from "@/core/hooks/useAuth";
import { getParentCategoryList } from "@/features/category/services/category.service";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import {
  type SkuGrandTotal,
  type SkuPerformanceItem,
  type SkuPerformanceQueryBase,
  type SkuPerformanceSkuName,
  fetchSkuPerformanceExcel,
  fetchSkuPerformanceJson,
  fetchSkuPerformancePdf,
} from "@/features/reports/services/skuPerformance.service";

dayjs.extend(advancedFormat);

const ALL_SM_VALUE = "__all__";

function formatSkuInt(value: unknown): string {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.round(n).toLocaleString("en-US") : "0";
}

type RowRecord = SkuPerformanceItem & { __grand?: boolean };

export function SkuPerformanceReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";

  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [salesmenReady, setSalesmenReady] = useState(false);
  const [selectedSmKey, setSelectedSmKey] = useState<string>(ALL_SM_VALUE);

  const [categoryName, setCategoryName] = useState<string>("total");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string | undefined>(undefined);
  const [includeTonnage, setIncludeTonnage] = useState(false);
  const [skuFilter, setSkuFilter] = useState<SkuPerformanceSkuName | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [rows, setRows] = useState<SkuPerformanceItem[]>([]);
  const [grandTotal, setGrandTotal] = useState<SkuGrandTotal | null>(null);
  const [total, setTotal] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const allSalesmanLabel = isAdminHo ? "Total of Executive 4" : "All Salesman";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setCategoriesLoading(true);
        const res = await getParentCategoryList({ skip: 0, limit: 100, requestType: "dashboard" });
        const list = res?.body?.[0]?.data ?? [];
        if (!mounted) return;
        setParentCategories(list);
      } finally {
        if (mounted) setCategoriesLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setSalesmenReady(false);
    (async () => {
      try {
        setSalesmenLoading(true);
        if (isAdminHo) {
          const res = await getSalesmen();
          if (!cancelled) setSalesmen(res?.body ?? []);
        } else if (user?.externalId) {
          const res = await getAssociatedSalesmen(user.externalId);
          if (!cancelled) setSalesmen(res?.body ?? []);
        } else if (!cancelled) {
          setSalesmen([]);
        }
      } catch {
        if (!cancelled) setSalesmen([]);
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

  const buildQueryBase = useCallback(
    (skip: string, limit: string): SkuPerformanceQueryBase | null => {
      const isAll = selectedSmKey === ALL_SM_VALUE;
      let externalId: string | string[] | undefined;
      let smName: string | undefined;

      if (isAdminHo) {
        if (isAll) {
          externalId = undefined;
          smName = undefined;
        } else {
          const [ext, name] = selectedSmKey.split("||");
          externalId = ext || undefined;
          smName = name || undefined;
        }
      } else {
        if (isAll) {
          externalId = salesmen.map((s) => s.externalId).filter(Boolean);
          smName = undefined;
        } else {
          const [ext, name] = selectedSmKey.split("||");
          externalId = ext || undefined;
          smName = name || undefined;
        }
      }

      if (!isAdminHo && isAll && (!externalId || (Array.isArray(externalId) && externalId.length === 0))) {
        return null;
      }

      return {
        skip,
        limit,
        categoryName,
        skuName: skuFilter,
        searchQuery,
        requestType: "dashboard",
        externalId,
        smName,
        isTonnage: includeTonnage,
      };
    },
    [selectedSmKey, isAdminHo, salesmen, categoryName, skuFilter, searchQuery, includeTonnage],
  );

  const fetchData = useCallback(async () => {
    if (!salesmenReady) return;
    const q = buildQueryBase(
      page === 1 ? "0" : String((page - 1) * pageSize),
      String(pageSize),
    );
    if (!q) {
      setRows([]);
      setGrandTotal(null);
      setTotal(0);
      setLastUpdatedAt(undefined);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetchSkuPerformanceJson(q);
      setRows(res.rows ?? []);
      setTotal(res.total ?? 0);
      setGrandTotal(res.grandTotal ?? null);
      setLastUpdatedAt(res.lastUpdatedAt);
    } catch {
      setRows([]);
      setGrandTotal(null);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [salesmenReady, buildQueryBase, page, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categoryOptions = useMemo(
    () => [
      { value: "total", label: "Total" },
      ...parentCategories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [parentCategories],
  );

  const salesmanOptions = useMemo(
    () => [
      { value: ALL_SM_VALUE, label: allSalesmanLabel },
      ...salesmen.map((s) => ({
        value: `${s.externalId}||${s.name}`,
        label: s.name,
      })),
    ],
    [salesmen, allSalesmanLabel],
  );

  const tableData: RowRecord[] = useMemo(() => {
    if (!grandTotal) return rows as RowRecord[];
    const gt = grandTotal;
    const grandRow: RowRecord = {
      productCode: "",
      productName: "Grand Total",
      __grand: true,
      ftd: gt.ftd,
      mtd: gt.mtd,
      lmtd: gt.lmtd,
      lymtd: gt.lymtd,
      ftdTonnage: gt.ftdTonnage,
      mtdTonnage: gt.mtdTonnage,
      lmtdTonnage: gt.lmtdTonnage,
      lymtdTonnage: gt.lymtdTonnage,
      percentage: gt.percentage,
      percentageTonnage: gt.percentageTonnage,
    };
    return [grandRow, ...(rows as RowRecord[])];
  }, [rows, grandTotal]);

  const toggleSkuFilter = (value: SkuPerformanceSkuName) => {
    setPage(1);
    setSkuFilter((prev) => (prev === value ? undefined : value));
  };

  const columns: ColumnsType<RowRecord> = useMemo(() => {
    const detailGrowth = (r: RowRecord): React.ReactNode => {
      if (r.__grand) {
        if (includeTonnage) {
          const p = Number(r.percentageTonnage ?? 0);
          if (p === 0) return <span>0%</span>;
          return (
            <span className={p > 0 ? "text-emerald-600" : "text-rose-600"}>{formatSkuInt(p)}%</span>
          );
        }
        const p = Number(r.percentage ?? 0);
        if (p === 0) return <span>0%</span>;
        return (
          <span className={p > 0 ? "text-emerald-600" : "text-rose-600"}>{formatSkuInt(p)}%</span>
        );
      }
      if (includeTonnage) {
        const p = Number(r.percentageTonnage ?? 0);
        if (p === 0) return <span>0%</span>;
        const pct = p * 100;
        return (
          <span className={pct > 0 ? "text-emerald-600" : "text-rose-600"}>{Math.round(pct)}%</span>
        );
      }
      const p = Number(r.percentage ?? 0);
      if (p === 0) return <span>0</span>;
      const pct = p * 100;
      return (
        <span className={pct > 0 ? "text-emerald-600" : "text-rose-600"}>{Math.round(pct)}%</span>
      );
    };

    return [
      { title: "SKU Code", dataIndex: "productCode", key: "productCode" },
      { title: "SKU Name", dataIndex: "productName", key: "productName" },
      {
        title: includeTonnage ? "FTD Tonnage" : "FTD",
        key: "ftd",
        align: "right",
        render: (_: unknown, r) =>
          includeTonnage ? formatSkuInt(r.ftdTonnage) : formatSkuInt(r.ftd),
      },
      {
        title: includeTonnage ? "MTD Tonnage" : "MTD",
        key: "mtd",
        align: "right",
        render: (_: unknown, r) =>
          includeTonnage ? formatSkuInt(r.mtdTonnage) : formatSkuInt(r.mtd),
      },
      {
        title: includeTonnage ? "LMTD Tonnage" : "LMTD",
        key: "lmtd",
        align: "right",
        render: (_: unknown, r) =>
          includeTonnage ? formatSkuInt(r.lmtdTonnage) : formatSkuInt(r.lmtd),
      },
      {
        title: includeTonnage ? "LYMTD Tonnage" : "LYMTD",
        key: "lymtd",
        align: "right",
        render: (_: unknown, r) =>
          includeTonnage ? formatSkuInt(r.lymtdTonnage) : formatSkuInt(r.lymtd),
      },
      {
        title: "% Growth over LYMTD",
        key: "percentage",
        align: "right",
        render: (_: unknown, r) => detailGrowth(r),
      },
    ];
  }, [includeTonnage]);

  const downloadArrayBuffer = (data: ArrayBuffer, filename: string, mime: string) => {
    const file = new Blob([data], { type: mime });
    const fileURL = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = fileURL;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(fileURL);
  };

  const handleExportAllExcel = async () => {
    const q = buildQueryBase("0", "5000");
    if (!q) {
      message.warning("No salesmen to export for this user.");
      return;
    }
    try {
      setExportingExcel(true);
      const data = await fetchSkuPerformanceExcel(q);
      downloadArrayBuffer(
        data,
        `SKU_PERFORMANCE_REPORT-${Date.now()}.xlsx`,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportAllPdf = async () => {
    const base = buildQueryBase("0", String(pageSize));
    if (!base) {
      message.warning("No salesmen to export for this user.");
      return;
    }
    try {
      setExportingPdf(true);
      const data = await fetchSkuPerformancePdf(base);
      downloadArrayBuffer(
        data,
        `SKU-PERFORMANCE-${dayjs().format("D-MMMM-YYYY")}.pdf`,
        "application/pdf",
      );
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">SKU Performance</h1>
          {lastUpdatedAt && (
            <div className="mt-1 text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-muted)]">Last Updated:</span>{" "}
              {dayjs(lastUpdatedAt).isValid()
                ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm")
                : String(lastUpdatedAt)}
            </div>
          )}
        </div>

        <Space>
          <Button
            disabled={rows.length < 1 || exportingPdf}
            loading={exportingPdf}
            onClick={handleExportAllPdf}
            title="Report available for selected SM"
          >
            Export All PDF
          </Button>
          <Button
            disabled={rows.length < 1 || exportingExcel}
            loading={exportingExcel}
            onClick={handleExportAllExcel}
          >
            Export All Excel
          </Button>
        </Space>
      </div>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 16 } }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input.Search
              placeholder="Search SKU"
              value={searchInput}
              onChange={(e) => {
                const v = e.target.value;
                setSearchInput(v);
                if (v === "" && searchQuery !== undefined) {
                  setPage(1);
                  setSearchQuery(undefined);
                }
              }}
              onSearch={(v) => {
                setPage(1);
                setSearchQuery(v || undefined);
              }}
              allowClear
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              value={categoryName}
              onChange={(v) => {
                setPage(1);
                setCategoryName(v);
              }}
              options={categoryOptions}
              loading={categoriesLoading}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              placeholder="Choose Salesman"
              value={selectedSmKey}
              onChange={(val) => {
                setPage(1);
                setSelectedSmKey(String(val ?? ALL_SM_VALUE));
              }}
              options={salesmanOptions}
              loading={salesmenLoading}
            />
          </div>

          <div className="md:col-span-2">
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
            <Space wrap>
              <Button
                type={includeTonnage ? "primary" : "default"}
                onClick={() => {
                  setPage(1);
                  setIncludeTonnage((p) => !p);
                }}
              >
                SHOW IN TONNAGE {includeTonnage ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={skuFilter === "FTD" ? "primary" : "default"}
                onClick={() => toggleSkuFilter("FTD")}
              >
                FTD SKU {skuFilter === "FTD" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={skuFilter === "MTD" ? "primary" : "default"}
                onClick={() => toggleSkuFilter("MTD")}
              >
                MTD SKU {skuFilter === "MTD" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={skuFilter === "NONBILLED" ? "primary" : "default"}
                onClick={() => toggleSkuFilter("NONBILLED")}
              >
                NON BILLED SKU {skuFilter === "NONBILLED" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={skuFilter === "TOPTEN" ? "primary" : "default"}
                onClick={() => toggleSkuFilter("TOPTEN")}
              >
                TOP 10 SKU {skuFilter === "TOPTEN" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
            </Space>
          </div>
        </div>
      </Card>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 0 } }}
      >
        <Table<RowRecord>
          rowKey={(r, i) => (r.__grand ? "__grand__" : `${r.productCode}-${r.productName}-${i}`)}
          columns={columns}
          dataSource={tableData}
          loading={loading}
          rowClassName={(r) => (r.__grand ? "bg-[#f7e5b8]/90 font-medium" : "")}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (p, ps) => {
              setPage(p);
              if (ps !== pageSize) setPageSize(ps);
            },
          }}
        />
      </Card>
    </div>
  );
}
