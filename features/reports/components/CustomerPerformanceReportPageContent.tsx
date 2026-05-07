"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, Card, Input, Select, Space, Table, Tag, message } from "antd";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { useAuth } from "@/core/hooks/useAuth";
import { getParentCategoryList } from "@/features/category/services/category.service";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import {
  fetchCustomerPerformanceJson,
  fetchCustomerPerformanceExcel,
  type CustomerPerformanceCustFilter,
  type CustomerPerformanceGrandTotal,
  type CustomerPerformanceItem,
} from "@/features/reports/services/customerPerformance.service";

function formatInt0(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

type CustomerTableRow = CustomerPerformanceItem & { isGrandTotalRow?: boolean };

function buildDisplayRows(
  rows: CustomerPerformanceItem[],
  grandTotal: CustomerPerformanceGrandTotal | null,
): CustomerTableRow[] {
  if (!grandTotal || rows.length === 0) return rows;
  const summaryRow: CustomerTableRow = {
    customerCode: "",
    customerName: "Grand Total",
    ftd: grandTotal.ftd,
    mtd: grandTotal.mtd,
    lmtd: grandTotal.lmtd,
    lymtd: grandTotal.lymtd,
    percentage: grandTotal.percentage,
    ftdTonnage: grandTotal.ftdTonnage,
    mtdTonnage: grandTotal.mtdTonnage,
    lmtdTonnage: grandTotal.lmtdTonnage,
    lymtdTonnage: grandTotal.lymtdTonnage,
    percentageTonnage: grandTotal.percentageTonnage,
    isGrandTotalRow: true,
  };
  return [summaryRow, ...rows];
}

function renderRowGrowth(includeTonnage: boolean, r: CustomerTableRow) {
  if (r.isGrandTotalRow) {
    const p = Number(includeTonnage ? r.percentageTonnage : r.percentage);
    if (!Number.isFinite(p) || p === 0) return <span>0%</span>;
    return (
      <span className={p >= 0 ? "text-emerald-600" : "text-rose-600"}>{p}%</span>
    );
  }
  const ratio = Number(includeTonnage ? r.percentageTonnage : r.percentage);
  if (!Number.isFinite(ratio) || ratio === 0) return <span>0%</span>;
  const pct = Math.round(ratio * 100);
  return (
    <span className={pct >= 0 ? "text-emerald-600" : "text-rose-600"}>{pct}%</span>
  );
}

export function CustomerPerformanceReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";
  const restrictedExternalId =
    user?.userType && user.userType !== "ADMINHO" ? (user.externalId as string | undefined) : undefined;

  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [selectedSm, setSelectedSm] = useState<string>("all");

  const [categoryName, setCategoryName] = useState<string>("Total");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKey, setSearchKey] = useState<string | undefined>(undefined);

  const [includeTonnage, setIncludeTonnage] = useState(false);
  const [custPerFilter, setCustPerFilter] = useState<CustomerPerformanceCustFilter | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [rows, setRows] = useState<CustomerPerformanceItem[]>([]);
  const [grandTotal, setGrandTotal] = useState<CustomerPerformanceGrandTotal | null>(null);
  const [total, setTotal] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const allLabel = isAdminHo ? "Total of Executive 4" : "All Salesman";

  const effectiveExternalId = useMemo(() => {
    if (isAdminHo) {
      return selectedSm === "all" ? undefined : selectedSm;
    }
    return restrictedExternalId;
  }, [isAdminHo, selectedSm, restrictedExternalId]);

  const smNameForPdf = useMemo(() => {
    if (selectedSm === "all") return "All";
    const sm = salesmen.find((s) => s.externalId === selectedSm);
    return sm?.name ?? "All";
  }, [selectedSm, salesmen]);

  useEffect(() => {
    if (!user?.externalId && !isAdminHo) return;
    let mounted = true;
    (async () => {
      try {
        setSalesmenLoading(true);
        if (isAdminHo) {
          const res = await getSalesmen();
          const list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
          if (!mounted) return;
          setSalesmen(list);
        } else if (user?.externalId) {
          const res = await getAssociatedSalesmen(user.externalId);
          const list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
          if (!mounted) return;
          setSalesmen(list);
        }
      } finally {
        if (mounted) setSalesmenLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.externalId, isAdminHo]);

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

  const categoryOptions = useMemo(
    () => [
      { value: "Total", label: "Total" },
      ...parentCategories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [parentCategories],
  );

  const salesmanOptions = useMemo(
    () => [
      { value: "all", label: allLabel },
      ...salesmen.map((s) => ({ value: s.externalId, label: s.name })),
    ],
    [salesmen, allLabel],
  );

  const fetchData = useCallback(async () => {
    if (!isAdminHo && !restrictedExternalId) return;
    setLoading(true);
    try {
      const skip = page === 1 ? "0" : String((page - 1) * pageSize);
      const limit = String(pageSize);
      const res = await fetchCustomerPerformanceJson({
        skip,
        limit,
        categoryName,
        searchKey,
        custPerFilter,
        externalId: effectiveExternalId,
      });
      setRows(res.rows);
      setGrandTotal(res.grandTotal);
      setTotal(res.total);
      setLastUpdatedAt(res.lastUpdatedAt);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    pageSize,
    categoryName,
    searchKey,
    custPerFilter,
    effectiveExternalId,
    isAdminHo,
    restrictedExternalId,
  ]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const displayRows = useMemo(
    () => buildDisplayRows(rows, grandTotal),
    [rows, grandTotal],
  );

  const columns = useMemo(() => {
    return [
      { title: "Cust Code", dataIndex: "customerCode", key: "customerCode" },
      { title: "Customer Name", dataIndex: "customerName", key: "customerName" },
      {
        title: includeTonnage ? "FTD Tonnage" : "FTD",
        key: "ftd",
        align: "right" as const,
        render: (_: unknown, r: CustomerTableRow) =>
          includeTonnage ? formatInt0(r.ftdTonnage) : formatInt0(r.ftd),
      },
      {
        title: includeTonnage ? "MTD Tonnage" : "MTD",
        key: "mtd",
        align: "right" as const,
        render: (_: unknown, r: CustomerTableRow) =>
          includeTonnage ? formatInt0(r.mtdTonnage) : formatInt0(r.mtd),
      },
      {
        title: includeTonnage ? "LMTD Tonnage" : "LMTD",
        key: "lmtd",
        align: "right" as const,
        render: (_: unknown, r: CustomerTableRow) =>
          includeTonnage ? formatInt0(r.lmtdTonnage) : formatInt0(r.lmtd),
      },
      {
        title: includeTonnage ? "LYMTD Tonnage" : "LYMTD",
        key: "lymtd",
        align: "right" as const,
        render: (_: unknown, r: CustomerTableRow) =>
          includeTonnage ? formatInt0(r.lymtdTonnage) : formatInt0(r.lymtd),
      },
      {
        title: "% Growth over LYMTD",
        key: "percentage",
        align: "right" as const,
        render: (_: unknown, r: CustomerTableRow) => renderRowGrowth(includeTonnage, r),
      },
    ];
  }, [includeTonnage]);

  const isTopTen = custPerFilter === "TOPTENOUTLET";

  const downloadArrayBufferExcel = (data: ArrayBuffer, baseName: string) => {
    const file = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const fileURL = URL.createObjectURL(file);
    const anchorTag = document.createElement("a");
    anchorTag.href = fileURL;
    anchorTag.download = `${baseName}-${Date.now()}.xlsx`;
    anchorTag.click();
    URL.revokeObjectURL(fileURL);
  };

  const filterLabel = useMemo(() => {
    switch (custPerFilter) {
      case "FTDOUTLET":
        return "FTD OUTLET";
      case "MTDOUTLET":
        return "MTD OUTLET";
      case "NONBILLEDOUTLET":
        return "NON BILLED OUTLET";
      case "TOPTENOUTLET":
        return "TOP TEN OUTLET";
      default:
        return "ALL";
    }
  }, [custPerFilter]);

  const handleExportAllExcel = async () => {
    if (!isAdminHo && !restrictedExternalId) return;
    try {
      setExportingExcel(true);
      const data = await fetchCustomerPerformanceExcel({
        skip: "0",
        limit: "5000",
        categoryName,
        searchKey,
        custPerFilter,
        externalId: effectiveExternalId,
        responseType: "EXCEL",
      });
      downloadArrayBufferExcel(data, "CUSTOMER_PERFORMANCE_REPORT");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportPdf = async () => {
    if (!rows.length) return;
    try {
      setExportingPdf(true);
      const pdfMakeModule = await import("pdfmake/build/pdfmake");
      const pdfFontsModule = await import("pdfmake/build/vfs_fonts");
      type PdfMakeStatic = {
        vfs?: unknown;
        createPdf: (doc: TDocumentDefinitions) => { download: (filename: string) => void };
      };
      type PdfFonts = { pdfMake?: { vfs?: unknown } };
      const pdfMake =
        (pdfMakeModule as unknown as { default?: PdfMakeStatic }).default ??
        (pdfMakeModule as unknown as PdfMakeStatic);
      const pdfFonts =
        (pdfFontsModule as unknown as { default?: PdfFonts }).default ??
        (pdfFontsModule as unknown as PdfFonts);
      if (pdfFonts?.pdfMake?.vfs) pdfMake.vfs = pdfFonts.pdfMake.vfs;

      const lastUpdatedText =
        lastUpdatedAt && dayjs(lastUpdatedAt).isValid()
          ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm")
          : lastUpdatedAt
            ? String(lastUpdatedAt)
            : "";

      type HeaderCell = { text: string; bold?: boolean; alignment?: "right" | "left" | "center" };
      type BodyCell = string | HeaderCell;
      const headerRow: HeaderCell[] = [
        { text: "Customer Code", bold: true },
        { text: "Customer Name", bold: true },
        { text: includeTonnage ? "FTD Tonnage" : "FTD", bold: true, alignment: "right" },
        { text: includeTonnage ? "MTD Tonnage" : "MTD", bold: true, alignment: "right" },
        { text: includeTonnage ? "LMTD Tonnage" : "LMTD", bold: true, alignment: "right" },
        { text: includeTonnage ? "LYMTD Tonnage" : "LYMTD", bold: true, alignment: "right" },
        { text: "% Growth over LYMTD", bold: true, alignment: "right" },
      ];

      const body: BodyCell[][] = [headerRow];

      const rowPctText = (r: CustomerPerformanceItem) => {
        const ratio = Number(includeTonnage ? r.percentageTonnage : r.percentage);
        if (!Number.isFinite(ratio) || ratio === 0) return "0%";
        return `${Math.round(ratio * 100)}%`;
      };

      rows.forEach((r) => {
        const ftd = includeTonnage ? r.ftdTonnage ?? 0 : r.ftd ?? 0;
        const mtd = includeTonnage ? r.mtdTonnage ?? 0 : r.mtd ?? 0;
        const lmtd = includeTonnage ? r.lmtdTonnage ?? 0 : r.lmtd ?? 0;
        const lymtd = includeTonnage ? r.lymtdTonnage ?? 0 : r.lymtd ?? 0;
        body.push([
          String(r.customerCode ?? ""),
          String(r.customerName ?? ""),
          { text: formatInt0(ftd), alignment: "right" },
          { text: formatInt0(mtd), alignment: "right" },
          { text: formatInt0(lmtd), alignment: "right" },
          { text: formatInt0(lymtd), alignment: "right" },
          { text: rowPctText(r), alignment: "right" },
        ]);
      });

      if (grandTotal) {
        const gf = includeTonnage ? grandTotal.ftdTonnage : grandTotal.ftd;
        const gm = includeTonnage ? grandTotal.mtdTonnage : grandTotal.mtd;
        const gl = includeTonnage ? grandTotal.lmtdTonnage : grandTotal.lmtd;
        const gy = includeTonnage ? grandTotal.lymtdTonnage : grandTotal.lymtd;
        const gp = Number(includeTonnage ? grandTotal.percentageTonnage : grandTotal.percentage);
        body.push([
          "",
          { text: "Grand Total", bold: true },
          { text: formatInt0(gf), alignment: "right", bold: true },
          { text: formatInt0(gm), alignment: "right", bold: true },
          { text: formatInt0(gl), alignment: "right", bold: true },
          { text: formatInt0(gy), alignment: "right", bold: true },
          { text: `${Number.isFinite(gp) ? gp : 0}%`, alignment: "right", bold: true },
        ]);
      }

      const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        content: [
          {
            text: "CUSTOMER PERFORMANCE",
            fontSize: 16,
            bold: true,
            alignment: "center",
            margin: [0, 0, 0, 10],
          },
          {
            columns: [
              [
                { text: `CATEGORY FILTER: ${String(categoryName).toUpperCase()}`, fontSize: 10 },
                { text: `FILTER TYPE: ${filterLabel}`, fontSize: 10 },
                { text: `SM NAME: ${smNameForPdf.toUpperCase()}`, fontSize: 10 },
              ],
              lastUpdatedText ? [{ text: `LAST UPDATED: ${lastUpdatedText}`, alignment: "right", fontSize: 10 }] : [{ text: "", fontSize: 10 }],
            ],
            margin: [0, 0, 0, 10],
          },
          {
            table: {
              headerRows: 1,
              widths: [80, "*", 55, 55, 55, 55, 58],
              body,
            },
            layout: "lightHorizontalLines",
          },
        ],
      };

      pdfMake
        .createPdf(docDefinition)
        .download(`CUSTOMER_PERFORMANCE-${dayjs().format("YYYY-MM-DD")}.pdf`);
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
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Customer Performance
          </h1>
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
            onClick={() => void handleExportPdf()}
          >
            Export PDF
          </Button>
          <Button
            disabled={rows.length < 1 || exportingExcel}
            loading={exportingExcel}
            onClick={() => void handleExportAllExcel()}
          >
            Export All Excel
          </Button>
        </Space>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 16 } }}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input.Search
              placeholder="Search Customer"
              value={searchInput}
              onChange={(e) => {
                const v = e.target.value;
                setSearchInput(v);
                if (v === "" && searchKey !== undefined) {
                  setPage(1);
                  setSearchKey(undefined);
                }
              }}
              onSearch={(v) => {
                setPage(1);
                setSearchKey(v || undefined);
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
              value={selectedSm}
              onChange={(v) => {
                setPage(1);
                setSelectedSm(v);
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
                type={custPerFilter === "FTDOUTLET" ? "primary" : "default"}
                onClick={() => {
                  setPage(1);
                  setCustPerFilter((prev) => (prev === "FTDOUTLET" ? undefined : "FTDOUTLET"));
                }}
              >
                FTD BILLING OUTLET {custPerFilter === "FTDOUTLET" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={custPerFilter === "MTDOUTLET" ? "primary" : "default"}
                onClick={() => {
                  setPage(1);
                  setCustPerFilter((prev) => (prev === "MTDOUTLET" ? undefined : "MTDOUTLET"));
                }}
              >
                MTD OUTLET {custPerFilter === "MTDOUTLET" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={custPerFilter === "NONBILLEDOUTLET" ? "primary" : "default"}
                onClick={() => {
                  setPage(1);
                  setCustPerFilter((prev) =>
                    prev === "NONBILLEDOUTLET" ? undefined : "NONBILLEDOUTLET",
                  );
                }}
              >
                NON BILLED OUTLET{" "}
                {custPerFilter === "NONBILLEDOUTLET" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
              <Button
                type={custPerFilter === "TOPTENOUTLET" ? "primary" : "default"}
                onClick={() => {
                  setPage(1);
                  setCustPerFilter((prev) =>
                    prev === "TOPTENOUTLET" ? undefined : "TOPTENOUTLET",
                  );
                }}
              >
                TOP 10 OUTLET {custPerFilter === "TOPTENOUTLET" ? <Tag className="ml-2">(X)</Tag> : null}
              </Button>
            </Space>
          </div>
        </div>
      </Card>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 0 } }}>
        <Table<CustomerTableRow>
          rowKey={(r) =>
            r.isGrandTotalRow ? "__grand_total__" : `${r.customerCode}-${r.customerName}`
          }
          columns={columns}
          dataSource={displayRows}
          loading={loading}
          rowClassName={(r) =>
            r.isGrandTotalRow ? "bg-amber-100/80 font-semibold dark:bg-amber-950/40" : ""
          }
          pagination={
            isTopTen
              ? false
              : {
                  current: page,
                  pageSize,
                  total,
                  onChange: (p, ps) => {
                    setPage(p);
                    if (ps !== pageSize) setPageSize(ps);
                  },
                }
          }
          locale={{
            emptyText: loading ? "Data Loading..." : "No Data Available",
          }}
        />
      </Card>
    </div>
  );
}
