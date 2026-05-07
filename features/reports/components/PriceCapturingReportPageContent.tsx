"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { App, Button, Card, Checkbox, DatePicker, Select, Spin } from "antd";
import {
  fetchCapturedData,
  listAllExecutives,
  type ExecutiveListItem,
} from "@/features/reports/services/reports.service";

type CapturedRecord = {
  _id?: string;
  channel?: string;
  date?: string | number;
  capturedBy?: { name?: string };
  customerDetail?: {
    province?: string;
    city?: string;
    area?: string;
    mobile?: string;
    shopName?: string;
    location?: string;
    reportType?: string;
  };
  parentCategory?: string;
  childCategoryName?: string;
  productList?: ProductRecord[];
  unitSizeDetails?: Array<{
    unitSize?: string;
    products?: ProductRecord[];
  }>;
};

type ProductRecord = {
  masterCode?: string;
  productCode?: string;
  masterName?: string;
  type?: string;
  brand?: string;
  BRAND?: string;
  productName?: string;
  unitSize?: string;
  caseSize?: string | number;
  casePrice?: string | number;
  unitPrice?: string | number;
  costPrice?: string | number;
  MSQ?: string | number;
  percentage?: string | number;
  competitiveProduct?: ProductRecord[];
};

function formatApiDate(d: Dayjs): string {
  return d.format("DD/MM/YYYY");
}

function toNumber(val: unknown): number {
  if (typeof val === "number") return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function formatPriceCapturingDate(val: unknown): string {
  const parsed = dayjs(val as string | number | Date);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm") : "NA";
}

function toMonthLabel(val: unknown): string {
  const parsed = dayjs(val as string | number | Date);
  const shortMonth = parsed.isValid() ? parsed.format("MMM") : dayjs().format("MMM");
  return `${shortMonth}-${dayjs().year()}`;
}

function buildExportRows(records: CapturedRecord[]) {
  const rows: Array<Record<string, string | number>> = [];

  const pushExportRow = (
    item: CapturedRecord,
    product: ProductRecord,
    unitSizeOverride?: string,
  ) => {
    rows.push({
      // ID: item._id ?? "NA",
      Brand: product.brand ?? product.BRAND ?? "NA",
      "DG Product Code": product.productCode ?? "NA",
      "Product Name": product.productName ?? "NA",
      "Cost Price": toNumber(product.costPrice),
      "Case Price": toNumber(product.casePrice),
      "Unit Price": toNumber(product.unitPrice),
      "Monthly Sales In Qty": toNumber(product.MSQ),
      "Employee Name": item.capturedBy?.name ?? "NA",
      "Shop Name": item.customerDetail?.shopName ?? "NA",
      "Mobile Number": item.customerDetail?.mobile ?? "NA",
      Location: item.customerDetail?.location ?? "",
      Province: item.customerDetail?.province ?? "NA",
      Channel: item.channel ?? "NA",
      "Compound/Area": item.customerDetail?.area ?? "NA",
      "Price Capturing Date": formatPriceCapturingDate(item.date),
      Category: item.parentCategory ?? "NA",
      "Sub Catagory": item.childCategoryName ?? "NA",
      "Case Size": toNumber(product.caseSize),
      "Unit Size": unitSizeOverride ?? product.unitSize ?? "NA",
      Month: toMonthLabel(item.date),
    });
  };

  records.forEach((item) => {
    const hasUnitSizeDetails = (item.unitSizeDetails ?? []).length > 0;

    if (hasUnitSizeDetails) {
      (item.unitSizeDetails ?? []).forEach((detail) => {
        (detail.products ?? []).forEach((product) => {
          pushExportRow(item, product, detail.unitSize);
          (product.competitiveProduct ?? []).forEach((compProduct) => {
            pushExportRow(item, compProduct, detail.unitSize);
          });
        });
      });
    } else {
      (item.productList ?? []).forEach((product) => {
        pushExportRow(item, product);
        (product.competitiveProduct ?? []).forEach((compProduct) => {
          pushExportRow(item, compProduct);
        });
      });
    }
  });

  return rows;
}

function normalizeCapturedRecords(raw: unknown): CapturedRecord[] {
  if (Array.isArray(raw)) return raw as CapturedRecord[];
  const obj = (raw ?? {}) as { body?: unknown; data?: unknown };
  if (Array.isArray(obj.body)) return obj.body as CapturedRecord[];
  const nestedBody = (obj.body ?? {}) as { body?: unknown };
  if (Array.isArray(nestedBody.body))
    return nestedBody.body as CapturedRecord[];
  if (Array.isArray(obj.data)) return obj.data as CapturedRecord[];
  const nestedData = (obj.data ?? {}) as { body?: unknown };
  if (Array.isArray(nestedData.body))
    return nestedData.body as CapturedRecord[];
  return [];
}

export function PriceCapturingReportPageContent() {
  const { message } = App.useApp();
  const [executives, setExecutives] = useState<ExecutiveListItem[]>([]);
  const [executivesLoading, setExecutivesLoading] = useState(true);

  const [range, setRange] = useState<[Dayjs, Dayjs]>(() => {
    const to = dayjs();
    const from = dayjs().subtract(10, "day");
    return [from, to];
  });
  const [externalId, setExternalId] = useState<string>("all");
  const [includeNonZeroMSQRRP, setIncludeNonZeroMSQRRP] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setExecutivesLoading(true);
        const list = await listAllExecutives();
        if (!mounted) return;
        setExecutives(list);
      } finally {
        if (mounted) setExecutivesLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const executiveOptions = useMemo(
    () => [
      { value: "all", label: "All" },
      ...executives.map((ex) => ({
        value: ex.externalId,
        label: ex.name,
      })),
    ],
    [executives],
  );

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const [from, to] = range;
      const fromDate = formatApiDate(from);
      const throughDate = formatApiDate(to);

      const raw = await fetchCapturedData({
        fromDate,
        throughDate,
        reportType: "price_capturing",
        externalId,
      });

      const records = normalizeCapturedRecords(raw);
      if (!records.length) {
        message.info("No data for selected filters.");
        return;
      }

      let rows = buildExportRows(records);

      if (includeNonZeroMSQRRP) {
        rows = rows.filter(
          (r) =>
            toNumber(r["Unit Price"]) !== 0 ||
            toNumber(r["Monthly Sales In Qty"]) !== 0 ||
            toNumber(r["Case Price"]) !== 0,
        );
      }

      if (rows.length === 0) {
        message.info("No data for selected filters.");
        return;
      }

      const XLSX = await import("xlsx");
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      const ts = dayjs().format("YYYY-MM-DD_HH-mm");
      XLSX.writeFile(wb, `price_capturing_${ts}.xlsx`);
    } catch (e) {
      message.error("Failed to generate report.");
      throw e;
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Price Capturing Reports
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Select a date range and salesman, then download the Excel report.
          </p>
        </div>
      </div>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 16 } }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Date Range
            </div>
            <DatePicker.RangePicker
              className="w-full"
              value={range}
              onChange={(val) => {
                if (val?.[0] && val?.[1]) setRange([val[0], val[1]]);
              }}
              allowClear={false}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Salesman
            </div>
            <Select
              className="w-full"
              value={externalId}
              onChange={setExternalId}
              options={executiveOptions}
              loading={executivesLoading}
              showSearch
              optionFilterProp="label"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Report Type
            </div>
            <Select
              className="w-full"
              value="price_capturing"
              options={[{ value: "price_capturing", label: "Price Capturing" }]}
              disabled
            />
          </div>

          <div className="md:col-span-2 flex items-center">
            <Checkbox
              checked={includeNonZeroMSQRRP}
              onChange={(e) => setIncludeNonZeroMSQRRP(e.target.checked)}
            >
              Non Zero Case Price, Unit Price &amp; MSQ in cases
            </Checkbox>
          </div>

          <div className="md:col-span-1 flex items-center justify-end">
            <Button
              type="primary"
              onClick={handleDownload}
              disabled={downloading || executivesLoading}
              loading={downloading}
              className="min-w-[220px]"
            >
              Generate &amp; Download Sheet
            </Button>
          </div>
        </div>

        {executivesLoading && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Spin size="small" />
            Loading salesmen...
          </div>
        )}
      </Card>
    </div>
  );
}
