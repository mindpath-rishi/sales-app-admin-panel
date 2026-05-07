"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, Card, Select, Space, Table, message } from "antd";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { useAuth } from "@/core/hooks/useAuth";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import {
  fetchTargetVsAchieveAdminPdfJson,
  fetchTargetVsAchieveExcel,
  fetchTargetVsAchieveJson,
  fetchTargetVsAchieveSmPdfJson,
  resolveTargetVsAchieveSalesmanCode,
  type TgtVsAchieveOutletRow,
  type TgtVsAchieveRow,
} from "@/features/reports/services/tgtVsAchieveReport.service";
import { toastService } from "@/core/services/toast.service";

function formatInt0(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

type PdfCell = string | { text: string; bold?: boolean; alignment?: "left" | "right" | "center"; color?: string };

export function TgtVsAchieveReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";

  const [salesmen, setSalesmen] = useState<SalesmanItem[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(false);
  const [associatedExternalIds, setAssociatedExternalIds] = useState<string[]>([]);
  const [listReady, setListReady] = useState(false);

  const [selectedSalesman, setSelectedSalesman] = useState<string>("all");
  const [rows, setRows] = useState<TgtVsAchieveRow[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);
  const [totalWorkingDays, setTotalWorkingDays] = useState(0);
  const [daysElapsed, setDaysElapsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const allLabel = isAdminHo ? "Total of Executive 4" : "All Salesman";

  const smNameDisplay = useMemo(() => {
    if (selectedSalesman === "all") return "all";
    const sm = salesmen.find((s) => s.externalId === selectedSalesman);
    return sm?.name ?? selectedSalesman;
  }, [selectedSalesman, salesmen]);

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
          setAssociatedExternalIds(list.map((s) => s.externalId));
        }
      } finally {
        if (mounted) {
          setSalesmenLoading(false);
          setListReady(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.externalId, isAdminHo]);

  const fetchMain = useCallback(async () => {
    if (!listReady) return;
    if (!isAdminHo && !user?.externalId) return;

    setLoading(true);
    try {
      const salesmanCode = resolveTargetVsAchieveSalesmanCode({
        isAdminHo,
        selection: selectedSalesman === "all" ? "all" : "one",
        singleExternalId: selectedSalesman === "all" ? undefined : selectedSalesman,
        associatedExternalIds,
      });
      const res = await fetchTargetVsAchieveJson({ salesmanCode });
      setRows(res.rows);
      setLastUpdatedAt(res.lastUpdatedAt);
      setTotalWorkingDays(res.totalWorkingDays);
      setDaysElapsed(res.daysElapsed);
    } finally {
      setLoading(false);
    }
  }, [
    listReady,
    isAdminHo,
    user?.externalId,
    selectedSalesman,
    associatedExternalIds,
  ]);

  useEffect(() => {
    fetchMain();
  }, [fetchMain]);

  const salesmanOptions = useMemo(
    () =>
      salesmen.map((s) => ({
        value: s.externalId,
        label: s.name,
      })),
    [salesmen],
  );

  const downloadExcelBlob = (data: ArrayBuffer, baseName: string) => {
    const file = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}-${Date.now()}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = async () => {
    if (!rows.length) {
      toastService.error("No data to export.");
      return;
    }
    try {
      setExportingExcel(true);
      const salesmanCode = resolveTargetVsAchieveSalesmanCode({
        isAdminHo,
        selection: selectedSalesman === "all" ? "all" : "one",
        singleExternalId: selectedSalesman === "all" ? undefined : selectedSalesman,
        associatedExternalIds,
      });
      const buf = await fetchTargetVsAchieveExcel({
        salesmanCode,
        reportType: "total",
        category: "all",
        subCategory: undefined,
        responseType: "EXCEL",
      });
      downloadExcelBlob(buf, "TARGET_VS_ACHIVE_REPORT");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExportingExcel(false);
    }
  };

  const buildMainPdfTableBody = (data: TgtVsAchieveRow[]): PdfCell[][] => {
    const heading = "#c00000";
    const fill = "#ffe699";
    const headerRow: PdfCell[] = [
      { text: "Category", bold: true, color: heading },
      { text: "Budget", bold: true, alignment: "right", color: heading },
      { text: "ACH", bold: true, alignment: "right", color: heading },
      { text: "%ACH", bold: true, alignment: "right", color: heading },
      { text: "FTD", bold: true, alignment: "right", color: heading },
      { text: "LYMTD", bold: true, alignment: "right", color: heading },
      { text: "%GRTH", bold: true, alignment: "right", color: heading },
      { text: "Closing", bold: true, alignment: "right", color: heading },
    ];
    const body: PdfCell[][] = [headerRow];
    data.forEach((item) => {
      const gt = item.category === "Grand Total";
      const g = (v: unknown) => formatInt0(v);
      const growth = Number(item.growthPercentage ?? 0);
      body.push([
        { text: String(item.category ?? "N/A"), bold: true, color: gt ? heading : "#202020" },
        { text: g(item.budget), alignment: "right", color: gt ? heading : "#202020" },
        { text: g(item.mtd), alignment: "right", color: gt ? heading : "#202020" },
        { text: `${g(item.achievePercentage)}%`, alignment: "right", color: gt ? heading : "#202020" },
        { text: g(item.ftd), alignment: "right", color: gt ? heading : "#202020" },
        { text: g(item.lymtd), alignment: "right", color: gt ? heading : "#202020" },
        {
          text: `${g(item.growthPercentage)}%`,
          alignment: "right",
          color: growth < 0 ? "#FF0000" : "#699468",
        },
        { text: g(item.closing), alignment: "right", color: gt ? heading : "#202020" },
      ]);
    });
    return body;
  };

  const buildSmBreakdownPdfBody = (data: TgtVsAchieveRow[]): PdfCell[][] => {
    const heading = "#c00000";
    const headerRow: PdfCell[] = [
      { text: "Executive", bold: true, color: heading },
      { text: "Budget", bold: true, alignment: "right", color: heading },
      { text: "ACH", bold: true, alignment: "right", color: heading },
      { text: "% ACH", bold: true, alignment: "right", color: heading },
      { text: "FTD", bold: true, alignment: "right", color: heading },
      { text: "LYMTD", bold: true, alignment: "right", color: heading },
      { text: "% GRTH", bold: true, alignment: "right", color: heading },
      { text: "Closing", bold: true, alignment: "right", color: heading },
    ];
    const body: PdfCell[][] = [headerRow];
    data.forEach((item) => {
      const gt = item.category === "Grand Total";
      const label = gt ? "Grand Total" : String(item.salesmanName ?? "");
      const g = (v: unknown) => formatInt0(v);
      const growth = Number(item.growthPercentage ?? 0);
      body.push([
        { text: label, bold: true, color: gt ? heading : "#202020" },
        { text: g(item.budget), alignment: "right" },
        { text: g(item.mtd), alignment: "right" },
        { text: `${g(item.achievePercentage)}%`, alignment: "right" },
        { text: g(item.ftd), alignment: "right" },
        { text: g(item.lymtd), alignment: "right" },
        {
          text: `${g(item.growthPercentage)}%`,
          alignment: "right",
          color: growth >= 0 ? "#699468" : "#fc1239",
        },
        { text: g(item.closing), alignment: "right" },
      ]);
    });
    return body;
  };

  const buildOutletPdfBody = (data: TgtVsAchieveOutletRow[]): PdfCell[][] => {
    const heading = "#c00000";
    const headerRow: PdfCell[] = [
      { text: "Outlets", bold: true, color: heading },
      { text: "CASES", bold: true, alignment: "right", color: heading },
    ];
    const body: PdfCell[][] = [headerRow];
    if (data.length) {
      data.forEach((item) => {
        const gt = item.customerName === "Grand Total";
        body.push([
          { text: String(item.customerName ?? ""), bold: true, color: gt ? heading : "#202020" },
          { text: formatInt0(item.totalQuantity), alignment: "right" },
        ]);
      });
    } else {
      body.push(
        [{ text: "No Record Found", color: "#202020" }, { text: "0", alignment: "right" }],
        [{ text: "Grand Total", bold: true, color: heading }, { text: "0", alignment: "right" }],
      );
    }
    return body;
  };

  const handleExportPdf = async () => {
    if (!rows.length) {
      toastService.error("No data to export.");
      return;
    }
    try {
      setExportingPdf(true);

      let secondaryRows: TgtVsAchieveRow[] | TgtVsAchieveOutletRow[] = [];
      if (selectedSalesman === "all") {
        secondaryRows = await fetchTargetVsAchieveAdminPdfJson();
      } else {
        secondaryRows = await fetchTargetVsAchieveSmPdfJson(selectedSalesman);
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

      const lastUpdatedText =
        lastUpdatedAt && dayjs(lastUpdatedAt).isValid()
          ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm")
          : lastUpdatedAt
            ? String(lastUpdatedAt)
            : "";

      const mainBody = buildMainPdfTableBody(rows);
      const secondBody =
        selectedSalesman === "all"
          ? buildSmBreakdownPdfBody(secondaryRows as TgtVsAchieveRow[])
          : buildOutletPdfBody(secondaryRows as TgtVsAchieveOutletRow[]);

      const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        pageOrientation: "landscape",
        content: [
          {
            text: "TARGET VS ACHIEVEMENT",
            fontSize: 16,
            bold: true,
            alignment: "center",
            color: "#225f93",
            decoration: "underline",
            margin: [0, 0, 0, 8],
          },
          {
            columns: [
              {
                width: 200,
                table: {
                  widths: [130, 50],
                  body: [
                    [
                      { text: "Total Working Days", bold: true, fontSize: 9 },
                      { text: String(totalWorkingDays), alignment: "center", fontSize: 9 },
                    ],
                    [
                      { text: "Days Elapsed", bold: true, fontSize: 9 },
                      { text: String(daysElapsed), alignment: "center", fontSize: 9 },
                    ],
                  ],
                },
                layout: "lightHorizontalLines",
              },
              lastUpdatedText
                ? { text: `Last Updated: ${lastUpdatedText}`, alignment: "right", fontSize: 9 }
                : { text: "" },
            ],
            margin: [0, 0, 0, 8],
          },
          {
            text: `USER NAME: ${String(user?.name ?? "").toUpperCase()}`,
            fontSize: 10,
            margin: [0, 0, 0, 4],
          },
          {
            text: `SALESMAN NAME: ${String(smNameDisplay).toUpperCase()}`,
            fontSize: 10,
            margin: [0, 0, 0, 10],
          },
          {
            table: {
              headerRows: 1,
              widths: ["*", "*", "*", "*", "*", "*", "*", "*"],
              body: mainBody,
            },
            layout: "lightHorizontalLines",
          },
          { text: "", pageBreak: "after" as const },
          {
            text:
              selectedSalesman === "all"
                ? "Salesman summary"
                : "Customer Today's Order",
            fontSize: 14,
            bold: true,
            alignment: "center",
            color: "#225f93",
            margin: [0, 0, 0, 10],
          },
          {
            table: {
              headerRows: 1,
              widths: selectedSalesman === "all" ? ["*", "*", "*", "*", "*", "*", "*", "*"] : ["*", 80],
              body: secondBody,
            },
            layout: "lightHorizontalLines",
          },
        ],
      };

      pdfMake
        .createPdf(docDefinition)
        .download(`TARGET-VS-ACHIEVEMENT-${dayjs().format("YYYY-MM-DD")}.pdf`);
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        title: "Category",
        dataIndex: "category",
        key: "category",
        render: (v: string) => (
          <span className={v === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>{v}</span>
        ),
      },
      {
        title: "Budget",
        key: "budget",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.budget)}
          </span>
        ),
      },
      {
        title: "ACH",
        key: "mtd",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.mtd)}
          </span>
        ),
      },
      {
        title: "% ACH",
        key: "achievePercentage",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.achievePercentage)}%
          </span>
        ),
      },
      {
        title: "FTD",
        key: "ftd",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.ftd)}
          </span>
        ),
      },
      {
        title: "LYMTD",
        key: "lymtd",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.lymtd)}
          </span>
        ),
      },
      {
        title: "% GRTH",
        key: "growthPercentage",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => {
          const n = Number(r.growthPercentage ?? 0);
          const cls =
            r.category === "Grand Total"
              ? "bg-[#ffe699] font-semibold"
              : n > 0
                ? "text-emerald-600"
                : "text-rose-600";
          return <span className={cls}>{formatInt0(r.growthPercentage)}%</span>;
        },
      },
      {
        title: "Closing",
        key: "closing",
        align: "right" as const,
        render: (_: unknown, r: TgtVsAchieveRow) => (
          <span className={r.category === "Grand Total" ? "bg-[#ffe699] font-semibold" : undefined}>
            {formatInt0(r.closing)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Target Vs Achievement</h1>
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
        <div className="max-w-md">
          <div className="mb-1 text-xs text-[var(--text-muted)]">Choose Salesman</div>
          <Select
            className="w-full"
            loading={salesmenLoading}
            showSearch
            optionFilterProp="label"
            value={selectedSalesman}
            onChange={(v) => setSelectedSalesman(v)}
            options={[{ value: "all", label: allLabel }, ...salesmanOptions]}
          />
        </div>
      </Card>

      <Table<TgtVsAchieveRow>
        size="small"
        rowKey={(_, i) => `row-${i}`}
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={false}
        scroll={{ x: "max-content" }}
        rowClassName={(record) =>
          record.category === "Grand Total" ? "bg-[#e7ac16]/30 font-semibold" : ""
        }
      />
    </div>
  );
}
