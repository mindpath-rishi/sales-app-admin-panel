import type { Dayjs } from "dayjs";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { axiosInstance } from "@/core/lib/api/axios";

export type InvoiceOrderGapItem = {
  orderNumber?: string;
  customerName?: string;
  customerCode?: string;
  productName?: string;
  productCode?: string;
  invoiceDate?: string;
  orderDate?: string;
  orderCases?: number | string;
  billedCases?: number | string;
  gap?: number | string;
  tonnage?: number | string;
  lastUpdatedAt?: number | string;
  [key: string]: unknown;
};

/** Matches Angular `prepareQuery` — backend Joi expects `isRequestForFile` as string. */
export type InvoiceOrderGapQuery = {
  skip: string;
  limit: string;
  /** Omit for ADMINHO “All”. String or repeated params for Express `$in`. */
  salesmanCode?: string | string[];
  searchKey?: string;
  fromDate: string;
  toDate: string;
  filterType: "invoiceDate" | "orderDate";
  /** Omit when false; use `"true"` for export so backend `=== 'true'` matches. */
  isRequestForFile?: "true" | "false";
};

type InvoiceOrderGapJsonResponse = {
  status?: number;
  body?: Array<{
    data?: InvoiceOrderGapItem[];
    totalCounts?: number[];
  }>;
};

export type InvoiceOrderGapResult = {
  rows: InvoiceOrderGapItem[];
  total: number;
  lastUpdatedAt?: number | string;
};

function appendInvoiceOrderGapParams(sp: URLSearchParams, q: InvoiceOrderGapQuery): void {
  sp.set("skip", q.skip);
  sp.set("limit", q.limit);
  sp.set("fromDate", q.fromDate);
  sp.set("toDate", q.toDate);
  sp.set("filterType", q.filterType);
  if (q.searchKey) sp.set("searchKey", q.searchKey);
  if (q.isRequestForFile) sp.set("isRequestForFile", q.isRequestForFile);

  const sc = q.salesmanCode;
  if (sc !== undefined && sc !== null) {
    if (Array.isArray(sc)) {
      for (const id of sc) {
        if (id) sp.append("salesmanCode", id);
      }
    } else if (sc) {
      sp.set("salesmanCode", sc);
    }
  }
}

export function buildInvoiceOrderGapQueryString(q: InvoiceOrderGapQuery): string {
  const sp = new URLSearchParams();
  appendInvoiceOrderGapParams(sp, q);
  return sp.toString();
}

/**
 * Matches Angular `selectDate` in invoice-against-order.component.ts:
 * from = new Date(YYYY-MM-DD).toISOString(), to = new Date(YYYY-MM-DD) + 24*60*59*1000 → ISO.
 */
export function invoiceGapDatesFromDayjsRange(from: Dayjs, to: Dayjs): { fromDate: string; toDate: string } {
  const fromStr = from.format("YYYY-MM-DD");
  const toStr = to.format("YYYY-MM-DD");
  const fromDate = new Date(fromStr).toISOString();
  const endMs = new Date(toStr).getTime() + 24 * 60 * 59 * 1000;
  const toDate = new Date(endMs).toISOString();
  return { fromDate, toDate };
}

export async function fetchInvoiceOrderGapJson(query: InvoiceOrderGapQuery): Promise<InvoiceOrderGapResult> {
  const qs = buildInvoiceOrderGapQueryString(query);
  const { data } = await axiosInstance.get<InvoiceOrderGapJsonResponse>(
    `${ENDPOINTS.user.invoiceOrderGapReport}?${qs}`,
  );
  const first = data?.body?.[0];
  const rows = first?.data ?? [];
  const total = first?.totalCounts?.[0] ?? 0;
  const lastUpdatedAt = rows?.[0]?.lastUpdatedAt;
  return { rows, total, lastUpdatedAt };
}

/** Response envelope `{ status, body }` where `body` is the xlsx workbook object (Angular `XLSX.writeFile(res.body, ...)`). */
export async function fetchInvoiceOrderGapExcel(
  query: Omit<InvoiceOrderGapQuery, "isRequestForFile">,
): Promise<unknown> {
  const qs = buildInvoiceOrderGapQueryString({ ...query, isRequestForFile: "true" });
  const { data } = await axiosInstance.get<{ status?: number; body?: unknown }>(
    `${ENDPOINTS.user.invoiceOrderGapReport}?${qs}`,
  );
  return data?.body ?? data;
}
