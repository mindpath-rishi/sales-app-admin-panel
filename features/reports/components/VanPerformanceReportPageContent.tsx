"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Button,
  Card,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { useAuth } from "@/core/hooks/useAuth";
import { getParentCategoryList } from "@/features/category/services/category.service";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import {
  fetchChildVanPerformance,
  fetchParentVanPerformance,
  fetchParentVanPerformanceExcel,
  type VanPerformanceFilter,
  type VanPerformanceGrandTotal,
  type VanPerformanceItem,
} from "@/features/reports/services/vanPerformance.service";

const VAN_FILTERS: { value: VanPerformanceFilter; label: string }[] = [
  { value: "FTD BILLED", label: "FTD BILLED" },
  { value: "FTD NON BILLED", label: "FTD NON BILLED" },
  { value: "MTD NON BILLED", label: "MTD NON BILLED" },
  { value: "DECLINING VAN", label: "DECLINING VAN" },
];

const casesInt = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

function formatVanCases(v: unknown): string {
  return casesInt.format(Math.round(Number(v ?? 0)));
}

function formatDateWithTime(val: number | string | undefined): string {
  if (val == null) return "";
  const d = typeof val === "number" ? dayjs(val) : dayjs(val);
  return d.isValid() ? d.format("YYYY-MM-DD HH:mm") : String(val);
}

function downloadArrayBufferExcel(data: ArrayBuffer, baseName: string) {
  const file = new Blob([data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const fileURL = URL.createObjectURL(file);
  const anchorTag = document.createElement("a");
  anchorTag.href = fileURL;
  anchorTag.download = `${baseName}-${Date.now()}.xlsx`;
  anchorTag.click();
  URL.revokeObjectURL(fileURL);
}

function renderRowGrowthCell(v: unknown) {
  const ratio = Number(v ?? 0);
  if (!Number.isFinite(ratio)) return <span>0</span>;
  if (ratio === 0) return <span>0</span>;
  const pct = Math.round(ratio * 100);
  return (
    <span className={pct >= 0 ? "text-emerald-600" : "text-rose-600"}>{pct}%</span>
  );
}

function renderGrandGrowthPercent(pct: unknown) {
  const p = Number(pct ?? 0);
  if (p === 0) return <span>0%</span>;
  return (
    <span className={p >= 0 ? "text-emerald-600" : "text-rose-600"}>{p}%</span>
  );
}

type VanTableRow = VanPerformanceItem & { isGrandTotalRow?: boolean };

function buildDisplayRows(
  rows: VanPerformanceItem[],
  grandTotal: VanPerformanceGrandTotal | null,
): VanTableRow[] {
  if (!grandTotal || rows.length === 0) return rows;
  const summaryRow: VanTableRow = {
    vanCode: "",
    vanName: "Grand Total",
    ftdTonnage: grandTotal.ftdTonnage,
    mtdTonnage: grandTotal.mtdTonnage,
    lmtdTonnage: grandTotal.lmtdTonnage,
    lymtdTonnage: grandTotal.lymtdTonnage,
    percentage: grandTotal.percentage,
    isGrandTotalRow: true,
  };
  return [summaryRow, ...rows];
}

export function VanPerformanceReportPageContent() {
  const { user } = useAuth();
  const restrictedExternalId =
    user?.userType && user.userType !== "ADMINHO" ? (user.externalId as string | undefined) : undefined;

  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [categoryName, setCategoryName] = useState<string>("Total");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKey, setSearchKey] = useState<string | undefined>(undefined);
  const [vanFilter, setVanFilter] = useState<VanPerformanceFilter | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [rows, setRows] = useState<VanPerformanceItem[]>([]);
  const [total, setTotal] = useState(0);
  const [grandTotal, setGrandTotal] = useState<VanPerformanceGrandTotal | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const [childModalOpen, setChildModalOpen] = useState(false);
  const [childVanCode, setChildVanCode] = useState<string | null>(null);
  const [childRows, setChildRows] = useState<VanPerformanceItem[]>([]);
  const [childLoading, setChildLoading] = useState(false);
  const [childSearch, setChildSearch] = useState("");
  const [childPage, setChildPage] = useState(1);
  const [childPageSize, setChildPageSize] = useState(10);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setCategoriesLoading(true);
        const res = await getParentCategoryList({ skip: 0, limit: 100, requestType: "dashboard" });
        const list = res?.body?.[0]?.data ?? [];
        if (!mounted) return;
        setParentCategories(list);
      } catch {
        // toast handled globally by interceptor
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

  const filterLabel = vanFilter ?? "ALL";

  const fetchData = async () => {
    setLoading(true);
    try {
      const skip = page === 1 ? "0" : String((page - 1) * pageSize);
      const limit = String(pageSize);
      const res = await fetchParentVanPerformance({
        skip,
        limit,
        categoryName,
        searchKey,
        vanFilter,
        externalId: restrictedExternalId,
      });
      setRows(res.rows);
      setTotal(res.total);
      setGrandTotal(res.grandTotal);
      setLastUpdatedAt(res.lastUpdatedAt);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, categoryName, searchKey, vanFilter, restrictedExternalId]);

  const handleVanFilterClick = (value: VanPerformanceFilter) => {
    setPage(1);
    setVanFilter((prev) => (prev === value ? undefined : value));
  };

  const handleExportAllExcel = async () => {
    try {
      setExporting(true);
      const data = await fetchParentVanPerformanceExcel({
        skip: "0",
        limit: "5000",
        categoryName,
        searchKey,
        vanFilter,
        externalId: restrictedExternalId,
        responseType: "EXCEL",
      });
      downloadArrayBufferExcel(data, "PARENT_VAN_PERFORMANCE_REPORT");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = async () => {
    if (rows.length < 1) return;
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

      const lastUpdatedText = lastUpdatedAt ? formatDateWithTime(lastUpdatedAt) : "";

      type HeaderCell = { text: string; bold?: boolean; alignment?: "right" | "left" | "center" };
      type BodyCell = string | HeaderCell;
      const headerRow: HeaderCell[] = [
        { text: "VAN Code", bold: true },
        { text: "VAN Name", bold: true },
        { text: "FTD Cases", bold: true, alignment: "right" },
        { text: "MTD Cases", bold: true, alignment: "right" },
        { text: "LMTD Cases", bold: true, alignment: "right" },
        { text: "LYMTD Cases", bold: true, alignment: "right" },
        { text: "% Growth over LYMTD", bold: true, alignment: "right" },
      ];

      const body: BodyCell[][] = [headerRow];

      rows.forEach((item) => {
        const ratio = Number(item.percentage ?? 0);
        const pctText =
          ratio === 0
            ? "0"
            : `${Math.round(Number.isFinite(ratio) ? ratio * 100 : 0)} %`;
        body.push([
          String(item.vanCode ?? ""),
          String(item.vanName ?? ""),
          { text: formatVanCases(item.ftdTonnage), alignment: "right" },
          { text: formatVanCases(item.mtdTonnage), alignment: "right" },
          { text: formatVanCases(item.lmtdTonnage), alignment: "right" },
          { text: formatVanCases(item.lymtdTonnage), alignment: "right" },
          { text: pctText, alignment: "right" },
        ]);
      });

      if (grandTotal) {
        const gp = Number(grandTotal.percentage ?? 0);
        body.push([
          "",
          { text: "Grand Total", bold: true },
          { text: formatVanCases(grandTotal.ftdTonnage), alignment: "right", bold: true },
          { text: formatVanCases(grandTotal.mtdTonnage), alignment: "right", bold: true },
          { text: formatVanCases(grandTotal.lmtdTonnage), alignment: "right", bold: true },
          { text: formatVanCases(grandTotal.lymtdTonnage), alignment: "right", bold: true },
          { text: `${gp}%`, alignment: "right", bold: true },
        ]);
      }

      const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        pageOrientation: "landscape",
        content: [
          {
            text: "VAN PERFORMANCE",
            fontSize: 16,
            bold: true,
            alignment: "center",
            margin: [0, 0, 0, 10],
          },
          {
            columns: [
              [
                {
                  text: `CATEGORY FILTER: ${String(categoryName).toUpperCase()}`,
                  fontSize: 10,
                },
                { text: `VAN TYPE: ${filterLabel}`, fontSize: 10 },
              ],
              lastUpdatedText
                ? [{ text: `LAST UPDATED: ${lastUpdatedText}`, alignment: "right", fontSize: 10 }]
                : [{ text: "", fontSize: 10 }],
            ],
            margin: [0, 0, 0, 10],
          },
          {
            table: {
              headerRows: 1,
              widths: [70, "*", 55, 55, 55, 55, 70],
              body,
            },
            layout: "lightHorizontalLines",
          },
        ],
      };

      pdfMake.createPdf(docDefinition).download(`VAN-PERFORMANCE-${dayjs().format("YYYY-MM-DD")}.pdf`);
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  const openChildModal = useCallback(
    async (vanCode: string) => {
      setChildVanCode(vanCode);
      setChildModalOpen(true);
      setChildSearch("");
      setChildPage(1);
      setChildLoading(true);
      try {
        const list = await fetchChildVanPerformance({
          categoryName,
          parentId: vanCode,
          externalId: restrictedExternalId,
        });
        setChildRows(list);
      } finally {
        setChildLoading(false);
      }
    },
    [categoryName, restrictedExternalId],
  );

  const filteredChildRows = useMemo(() => {
    const q = childSearch.trim().toLowerCase();
    if (!q) return childRows;
    return childRows.filter((r) => {
      const code = String(r.vanCode ?? "").toLowerCase();
      const name = String(r.vanName ?? "").toLowerCase();
      return code.includes(q) || name.includes(q);
    });
  }, [childRows, childSearch]);

  const childPagedRows = useMemo(() => {
    const start = (childPage - 1) * childPageSize;
    return filteredChildRows.slice(start, start + childPageSize);
  }, [filteredChildRows, childPage, childPageSize]);

  const columns = useMemo(
    () => [
      { title: "VAN Code", dataIndex: "vanCode", key: "vanCode" },
      { title: "VAN Name", dataIndex: "vanName", key: "vanName" },
      {
        title: "FTD Cases",
        dataIndex: "ftdTonnage",
        key: "ftdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "MTD Cases",
        dataIndex: "mtdTonnage",
        key: "mtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "LMTD Cases",
        dataIndex: "lmtdTonnage",
        key: "lmtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "LYMTD Cases",
        dataIndex: "lymtdTonnage",
        key: "lymtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "% Growth over LYMTD",
        dataIndex: "percentage",
        key: "percentage",
        align: "right" as const,
        render: (v: unknown, record: VanTableRow) =>
          record.isGrandTotalRow ? renderGrandGrowthPercent(v) : renderRowGrowthCell(v),
      },
      {
        title: "Action",
        key: "action",
        render: (_: unknown, record: VanTableRow) =>
          record.isGrandTotalRow ? null : (
            <Button size="small" onClick={() => openChildModal(record.vanCode)}>
              View Child
            </Button>
          ),
      },
    ],
    [openChildModal],
  );

  const displayRows = useMemo(
    () => buildDisplayRows(rows, grandTotal),
    [rows, grandTotal],
  );

  const childColumns = useMemo(
    () => [
      { title: "VAN Code", dataIndex: "vanCode", key: "vanCode" },
      { title: "VAN Name", dataIndex: "vanName", key: "vanName" },
      {
        title: "FTD Cases",
        dataIndex: "ftdTonnage",
        key: "ftdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "MTD Cases",
        dataIndex: "mtdTonnage",
        key: "mtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "LMTD Cases",
        dataIndex: "lmtdTonnage",
        key: "lmtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "LYMTD Cases",
        dataIndex: "lymtdTonnage",
        key: "lymtdTonnage",
        align: "right" as const,
        render: (v: unknown) => formatVanCases(v),
      },
      {
        title: "% Growth over LYMTD",
        dataIndex: "percentage",
        key: "percentage",
        align: "right" as const,
        render: (v: unknown) => renderRowGrowthCell(v),
      },
    ],
    [],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Parent Van Performance
          </h1>
          {lastUpdatedAt && (
            <div className="mt-1 text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-muted)]">Last Updated:</span>{" "}
              {formatDateWithTime(lastUpdatedAt)}
            </div>
          )}
        </div>

        <Space wrap>
          <Button
            type="default"
            onClick={() => void handleExportPdf()}
            disabled={rows.length < 1 || exportingPdf}
            loading={exportingPdf}
          >
            Export PDF
          </Button>
          <Button
            onClick={handleExportAllExcel}
            disabled={rows.length < 1 || exporting}
            loading={exporting}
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
          <div className="md:col-span-5">
            <Input.Search
              placeholder="Search VAN"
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

          <div className="md:col-span-4">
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
              {VAN_FILTERS.map((f) => (
                <Button
                  key={f.value}
                  type={vanFilter === f.value ? "primary" : "default"}
                  onClick={() => handleVanFilterClick(f.value)}
                >
                  {f.label}
                  {vanFilter === f.value ? <Tag className="ml-2">(x)</Tag> : null}
                </Button>
              ))}
            </Space>
          </div>
        </div>
      </Card>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 0 } }}
      >
        <Table<VanTableRow>
          rowKey={(r) => (r.isGrandTotalRow ? "__grand_total__" : r.vanCode)}
          columns={columns}
          dataSource={displayRows}
          loading={loading}
          rowClassName={(r) =>
            r.isGrandTotalRow ? "bg-amber-100/80 font-semibold dark:bg-amber-950/40" : ""
          }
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

      <Modal
        open={childModalOpen}
        title={childVanCode ? `Child Van Performance – ${childVanCode}` : "Child Van Performance"}
        onCancel={() => setChildModalOpen(false)}
        footer={null}
        width={1000}
        destroyOnHidden
      >
        <div className="space-y-3">
          <Input
            placeholder="Search child van"
            value={childSearch}
            onChange={(e) => {
              setChildSearch(e.target.value);
              setChildPage(1);
            }}
            allowClear
          />

          <Table
            rowKey={(r) => `${r.vanCode}-${r.vanName}`}
            columns={childColumns}
            dataSource={childPagedRows}
            loading={childLoading}
            pagination={{
              current: childPage,
              pageSize: childPageSize,
              total: filteredChildRows.length,
              onChange: (p, ps) => {
                setChildPage(p);
                if (ps !== childPageSize) setChildPageSize(ps);
              },
            }}
          />
        </div>
      </Modal>
    </div>
  );
}
