"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, Card, Input, Pagination, Select, Space, Table, message } from "antd";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { useAuth } from "@/core/hooks/useAuth";
import { getParentCategoryList } from "@/features/category/services/category.service";
import type { ParentCategoryItem } from "@/features/category/services/category.service";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import { getProvinces, type ProvincesRawBody } from "@/features/customers/services/customer.service";
import {
  fetchFocusedPackReportExcel,
  fetchFocusedPackReportJson,
  resolveFocusedPackExecCode,
  type FocusedPackGrandTotal,
  type FocusedPackItem,
  type FocusedPackQuery,
} from "@/features/reports/services/focusedPackReport.service";
import { toastService } from "@/core/services/toast.service";

const CHANNELS = [
  "SEMI WHOLESALERS",
  "Sundry Customer",
  "SUPERMARKETS",
  "Restaurants/ Take aways",
  "TUCK SHOP",
  "EXPORT TRADE",
  "Kitwe institutions",
  "SEMI WS 2",
  "MINES",
  "VAN SALES",
  "MKT VANS",
  "WHOLESALERS",
  "FORMAL RETAIL",
] as const;

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function normalizeProvinces(body: ProvincesRawBody | undefined): { label: string; value: string }[] {
  if (!body) return [];
  if (Array.isArray(body)) {
    return body.map((p) => {
      const name = (p.name ?? p.province ?? String(p)) as string;
      return { label: name, value: name };
    });
  }
  const maybe = body as { provinces?: string[] };
  if (Array.isArray(maybe.provinces)) {
    return maybe.provinces.map((name) => ({ label: name, value: name }));
  }
  const name = (body as { name?: string; province?: string }).name ??
    (body as { province?: string }).province;
  return name ? [{ label: name, value: name }] : [];
}

function formatInt0(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function formatRowGrowthPercent(p: unknown): string {
  const n = Number(p ?? 0);
  if (!Number.isFinite(n) || n === 0) return "0%";
  return `${Math.round(n * 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}%`;
}

function buildFocusedPackQuery(args: {
  page: number;
  pageSize: number;
  searchKey: string | undefined;
  category: string | undefined;
  channelType: string;
  province: string | undefined;
  isFocusedPack: string;
  responseType?: "EXCEL";
  isAdminHo: boolean;
  smSelection: "all" | "one";
  singleExecCode: string | undefined;
  associatedExternalIds: string[];
}): FocusedPackQuery {
  const skip = args.page === 1 ? "0" : String((args.page - 1) * args.pageSize);
  const limit =
    args.responseType === "EXCEL" ? "5000" : String(args.pageSize);
  const execCode = resolveFocusedPackExecCode({
    isAdminHo: args.isAdminHo,
    selectedSm: args.smSelection,
    singleExecCode: args.singleExecCode,
    associatedExternalIds: args.associatedExternalIds,
  });
  return {
    skip,
    limit,
    channelType: args.channelType,
    isFocusedPack: args.isFocusedPack,
    searchKey: args.searchKey || undefined,
    category: args.category,
    province: args.province,
    responseType: args.responseType,
    execCode: execCode as FocusedPackQuery["execCode"],
  };
}

export function FocusedPackReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";

  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [provinceOptions, setProvinceOptions] = useState<{ label: string; value: string }[]>([]);

  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [smListReady, setSmListReady] = useState(false);
  const [associatedExternalIds, setAssociatedExternalIds] = useState<string[]>([]);

  const [categoryName, setCategoryName] = useState<string>("total");
  const [searchInput, setSearchInput] = useState("");
  const [searchKey, setSearchKey] = useState<string | undefined>(undefined);
  const [channelType, setChannelType] = useState<string>("All");
  const [province, setProvince] = useState<string>("All");
  const [focusedPackValue, setFocusedPackValue] = useState<string>("All");
  const [smSelectValue, setSmSelectValue] = useState<string>("all");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [rows, setRows] = useState<FocusedPackItem[]>([]);
  const [grandTotal, setGrandTotal] = useState<FocusedPackGrandTotal | undefined>(undefined);
  const [total, setTotal] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const categoryParam = categoryName === "total" ? undefined : categoryName;

  const smParts = useMemo(() => {
    if (smSelectValue === "all") return { selection: "all" as const, exec: undefined };
    const [exec, ...nameParts] = smSelectValue.split("||");
    return {
      selection: "one" as const,
      exec: exec?.trim(),
      name: nameParts.join("||"),
    };
  }, [smSelectValue]);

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
    let mounted = true;
    (async () => {
      try {
        const res = await getProvinces();
        const raw = res?.body as ProvincesRawBody | undefined;
        if (!mounted) return;
        setProvinceOptions([{ label: "All province", value: "All" }, ...normalizeProvinces(raw)]);
      } catch {
        if (mounted) {
          setProvinceOptions([{ label: "All province", value: "All" }]);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.externalId) return;
    let mounted = true;
    (async () => {
      try {
        setSalesmenLoading(true);
        if (isAdminHo) {
          const res = await getSalesmen();
          const list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
          if (!mounted) return;
          setSalesmen(list);
        } else {
          const res = await getAssociatedSalesmen(user.externalId);
          const list = res?.body ?? [];
          if (!mounted) return;
          setSalesmen(list);
          setAssociatedExternalIds(list.map((s) => s.externalId));
        }
      } finally {
        if (mounted) {
          setSalesmenLoading(false);
          setSmListReady(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.externalId, isAdminHo]);

  const fetchPage = useCallback(async () => {
    if (!user?.externalId && !isAdminHo) return;
    if (!smListReady) return;

    setLoading(true);
    try {
      const q = buildFocusedPackQuery({
        page,
        pageSize,
        searchKey,
        category: categoryParam,
        channelType,
        province: province === "All" ? undefined : province,
        isFocusedPack: focusedPackValue,
        isAdminHo,
        smSelection: smParts.selection,
        singleExecCode: smParts.exec,
        associatedExternalIds,
      });
      const res = await fetchFocusedPackReportJson(q);
      setRows(res.rows);
      setGrandTotal(res.grandTotal);
      setTotal(res.total);
      setLastUpdatedAt(res.lastUpdatedAt);
    } finally {
      setLoading(false);
    }
  }, [
    user?.externalId,
    isAdminHo,
    smListReady,
    page,
    pageSize,
    searchKey,
    categoryParam,
    channelType,
    province,
    focusedPackValue,
    smParts.selection,
    smParts.exec,
    associatedExternalIds,
  ]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  const salesmanOptions = useMemo(
    () =>
      salesmen.map((s) => ({
        value: `${s.externalId}||${s.name}`,
        label: s.name,
      })),
    [salesmen],
  );

  const categoryOptions = useMemo(
    () => [
      { value: "total", label: "All Categories" },
      ...parentCategories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [parentCategories],
  );

  const channelOptions = useMemo(
    () => [{ value: "All", label: "All Channel" }, ...CHANNELS.map((c) => ({ value: c, label: c }))],
    [],
  );

  const onSearchEnter = () => {
    setPage(1);
    setSearchKey(searchInput.trim() || undefined);
  };

  const downloadArrayBuffer = (data: ArrayBuffer, baseName: string) => {
    const file = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const fileURL = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = fileURL;
    a.download = `${baseName}-${Date.now()}.xlsx`;
    a.click();
    URL.revokeObjectURL(fileURL);
  };

  const handleExportExcel = async () => {
    if (!rows.length) {
      toastService.error("No data to export.");
      return;
    }
    try {
      setExportingExcel(true);
      const q = buildFocusedPackQuery({
        page: 1,
        pageSize,
        searchKey,
        category: categoryParam,
        channelType,
        province: province === "All" ? undefined : province,
        isFocusedPack: focusedPackValue,
        responseType: "EXCEL",
        isAdminHo,
        smSelection: smParts.selection,
        singleExecCode: smParts.exec,
        associatedExternalIds,
      });
      const buf = await fetchFocusedPackReportExcel(q);
      downloadArrayBuffer(buf, "FOCUSED_PACK_REPORT");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      setExportingPdf(true);
      const q = buildFocusedPackQuery({
        page: 1,
        pageSize: 5000,
        searchKey,
        category: categoryParam,
        channelType,
        province: province === "All" ? undefined : province,
        isFocusedPack: focusedPackValue,
        isAdminHo,
        smSelection: smParts.selection,
        singleExecCode: smParts.exec,
        associatedExternalIds,
      });
      const res = await fetchFocusedPackReportJson(q);
      const dataRows = res.rows ?? [];
      if (!dataRows.length) {
        toastService.error("No data for selected filters.");
        return;
      }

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

      const gt = res.grandTotal;
      const lastUpdatedText =
        res.lastUpdatedAt && dayjs(res.lastUpdatedAt).isValid()
          ? dayjs(res.lastUpdatedAt).format("YYYY-MM-DD HH:mm")
          : res.lastUpdatedAt
            ? String(res.lastUpdatedAt)
            : "";

      type HC = { text: string; bold?: boolean; alignment?: "right" | "left" | "center"; color?: string };
      type Cell = string | HC;

      const headerRow: HC[] = [
        { text: "Master Code", bold: true },
        { text: "Master Name", bold: true },
        { text: "Channel", bold: true },
        { text: "FTD Billed OL", bold: true, alignment: "right" },
        { text: "FTD Case", bold: true, alignment: "right" },
        { text: "MTD Billed OL", bold: true, alignment: "right" },
        { text: "MTD Case", bold: true, alignment: "right" },
        { text: "LMTD Case", bold: true, alignment: "right" },
        { text: "MTD Tonnage", bold: true, alignment: "right" },
        { text: "% Growth over LMTD", bold: true, alignment: "right" },
      ];

      const body: Cell[][] = [headerRow];

      if (gt) {
        const pct =
          gt.percentage === 0 || gt.percentage === undefined
            ? "0%"
            : `${formatInt0(gt.percentage)}%`;
        const pctColor = (gt.percentage ?? 0) < 0 ? "#c00" : undefined;
        body.push([
          "",
          { text: "Grand Total", bold: true, alignment: "left" },
          "",
          { text: formatInt0(gt.ftdBilledOutlet), alignment: "right" },
          { text: formatInt0(gt.ftdCase), alignment: "right" },
          { text: formatInt0(gt.mtdBilledOutlet), alignment: "right" },
          { text: formatInt0(gt.mtdCase), alignment: "right" },
          { text: formatInt0(gt.lmtdCase), alignment: "right" },
          { text: formatInt0(gt.mtdTonnage), alignment: "right" },
          { text: pct, alignment: "right", color: pctColor },
        ]);
      }

      dataRows.forEach((r) => {
        const rowPct = formatRowGrowthPercent(r.percentage);
        const n = Number(r.percentage ?? 0);
        const rowPctColor = n < 0 ? "#c00" : undefined;
        body.push([
          String(r._id ?? ""),
          String(r.productName ?? ""),
          String(r.channelType ?? ""),
          { text: formatInt0(r.ftdBilledOutlet), alignment: "right" },
          { text: formatInt0(r.ftdCase), alignment: "right" },
          { text: formatInt0(r.mtdBilledOutlet), alignment: "right" },
          { text: formatInt0(r.mtdCase), alignment: "right" },
          { text: formatInt0(r.lmtdCase), alignment: "right" },
          { text: formatInt0(r.mtdTonnage), alignment: "right" },
          { text: rowPct, alignment: "right", color: rowPctColor },
        ]);
      });

      const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        pageOrientation: "landscape",
        content: [
          {
            text: "FOCUSED PACK REPORT",
            fontSize: 16,
            bold: true,
            alignment: "center",
            margin: [0, 0, 0, 8],
          },
          {
            columns: [
              [
                { text: `USER NAME: ${String(user?.name ?? "").toUpperCase()}`, fontSize: 9 },
                {
                  text: `CATEGORY: ${(categoryParam ?? "ALL").toUpperCase()}`,
                  fontSize: 9,
                },
                { text: `PROVINCE: ${province.toUpperCase()}`, fontSize: 9 },
                { text: `CHANNEL: ${channelType.toUpperCase()}`, fontSize: 9 },
              ],
              lastUpdatedText
                ? [{ text: `LAST UPDATED: ${lastUpdatedText}`, alignment: "right", fontSize: 9 }]
                : [{ text: "", fontSize: 9 }],
            ],
            margin: [0, 0, 0, 10],
          },
          {
            table: {
              headerRows: 1,
              widths: [50, "*", 70, 55, 50, 55, 50, 50, 55, 60],
              body,
            },
            layout: "lightHorizontalLines",
          },
        ],
      };

      pdfMake.createPdf(docDefinition).download(`FOCUSED_PACK-${dayjs().format("YYYY-MM-DD")}.pdf`);
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  const columns = useMemo(
    () => [
      { title: "Master Code", dataIndex: "_id", key: "_id", width: 100 },
      { title: "Master Name", dataIndex: "productName", key: "productName", ellipsis: true },
      { title: "Channel", dataIndex: "channelType", key: "channelType", width: 120 },
      {
        title: "FTD Billed OL",
        key: "ftdBilledOutlet",
        align: "right" as const,
        width: 110,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.ftdBilledOutlet),
      },
      {
        title: "FTD Case",
        key: "ftdCase",
        align: "right" as const,
        width: 90,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.ftdCase),
      },
      {
        title: "MTD Billed OL",
        key: "mtdBilledOutlet",
        align: "right" as const,
        width: 110,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.mtdBilledOutlet),
      },
      {
        title: "MTD Case",
        key: "mtdCase",
        align: "right" as const,
        width: 90,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.mtdCase),
      },
      {
        title: "LMTD Case",
        key: "lmtdCase",
        align: "right" as const,
        width: 90,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.lmtdCase),
      },
      {
        title: "MTD Tonnage",
        key: "mtdTonnage",
        align: "right" as const,
        width: 100,
        render: (_: unknown, r: FocusedPackItem) => formatInt0(r.mtdTonnage),
      },
      {
        title: "% Growth over LMTD",
        key: "percentage",
        align: "right" as const,
        width: 130,
        render: (_: unknown, r: FocusedPackItem) => {
          const n = Number(r.percentage ?? 0);
          const text = formatRowGrowthPercent(r.percentage);
          if (n === 0) return <span>0%</span>;
          return (
            <span className={n > 0 ? "text-emerald-600" : "text-rose-600"}>{text}</span>
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Focused Pack</h1>
          {lastUpdatedAt && (
            <div className="mt-1 text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-muted)]">Last Updated:</span>{" "}
              {dayjs(lastUpdatedAt).isValid()
                ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm")
                : String(lastUpdatedAt)}
            </div>
          )}
        </div>
        <Space wrap>
          <Button
            type="default"
            loading={exportingPdf}
            disabled={!rows.length}
            onClick={() => void handleExportPdf()}
          >
            Export PDF
          </Button>
          <Button type="primary" loading={exportingExcel} disabled={!rows.length} onClick={() => void handleExportExcel()}>
            Export All Excel
          </Button>
        </Space>
      </div>

      <Card size="small" className="border-[var(--border)] bg-[var(--surface)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">Search</div>
            <Input.Search
              placeholder="Search product"
              allowClear
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onSearch={() => onSearchEnter()}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">Product</div>
            <Select
              className="w-full"
              value={focusedPackValue}
              onChange={(v) => {
                setFocusedPackValue(v);
                setPage(1);
              }}
              options={[
                { value: "All", label: "All Products" },
                { value: "Yes", label: "Focused Pack" },
                { value: "No", label: "Non Focused Pack" },
              ]}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">Category</div>
            <Select
              className="w-full"
              loading={categoriesLoading}
              value={categoryName}
              onChange={(v) => {
                setCategoryName(v);
                setPage(1);
              }}
              options={categoryOptions}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">No of Products</div>
            <Select
              className="w-full"
              value={pageSize}
              onChange={(v) => {
                setPage(1);
                setPageSize(v);
              }}
              options={PAGE_SIZE_OPTIONS.map((n) => ({ value: n, label: `${n} rows` }))}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">Channel</div>
            <Select
              className="w-full"
              showSearch
              optionFilterProp="label"
              value={channelType}
              onChange={(v) => {
                setChannelType(v);
                setPage(1);
              }}
              options={channelOptions}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">Province</div>
            <Select
              className="w-full"
              showSearch
              optionFilterProp="label"
              value={province}
              onChange={(v) => {
                setProvince(v);
                setPage(1);
              }}
              options={provinceOptions}
            />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--text-muted)]">SM</div>
            <Select
              className="w-full"
              loading={salesmenLoading}
              showSearch
              optionFilterProp="label"
              value={smSelectValue}
              onChange={(v) => {
                setSmSelectValue(v);
                setPage(1);
              }}
              options={[{ value: "all", label: "All Salesman" }, ...salesmanOptions]}
            />
          </div>
        </div>
      </Card>

      {grandTotal && (
        <div className="overflow-x-auto rounded border border-[var(--border)] bg-[#f7e5b8]/90">
          <table className="min-w-full text-sm">
            <tbody>
              <tr>
                <td className="px-2 py-2" />
                <td className="px-2 py-2" />
                <td className="px-2 py-2 text-right font-medium">Grand Total</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.ftdBilledOutlet)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.ftdCase)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.mtdBilledOutlet)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.mtdCase)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.lmtdCase)}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatInt0(grandTotal.mtdTonnage)}</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {grandTotal.percentage === 0 || grandTotal.percentage === undefined ? (
                    "0%"
                  ) : (
                    <span
                      className={
                        (grandTotal.percentage ?? 0) > 0 ? "text-emerald-600" : "text-rose-600"
                      }
                    >
                      {formatInt0(grandTotal.percentage)}%
                    </span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <Table<FocusedPackItem>
        size="small"
        rowKey={(r, i) => `${String(r._id)}-${i}`}
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={false}
        scroll={{ x: "max-content" }}
      />

      {total > 0 && (
        <div className="flex justify-center pt-2">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            showSizeChanger={false}
            onChange={(p) => setPage(p)}
          />
        </div>
      )}
    </div>
  );
}
