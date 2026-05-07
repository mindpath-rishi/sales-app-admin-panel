import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";

export type PaymentDetailUser = {
  name?: string;
  externalId?: string;
  amount?: number | string;
};

/** Raw row from API before UI mapping */
export type PaymentReportApiRow = {
  paymentId?: string;
  compCode?: string;
  lastUpdatedAt?: string | number;
  paymentDate?: string | number;
  salesmanName?: string;
  customerName?: string;
  customerCode?: string;
  amount?: number | string;
  mode?: string;
  status?: string;
  fromBank?: string;
  branch?: string;
  transactionId?: string;
  comment?: string;
  publicUrl?: string;
  toBank?: string;
  sortCode?: string;
  paymentDetails?: PaymentDetailUser[];
  [key: string]: unknown;
};

export type PaymentReportRow = PaymentReportApiRow & {
  company?: string;
};

export type PaymentReportQuery = {
  skip: string;
  limit: string;
  searchKey?: string;
  externalId?: string;
  status?: "approved" | "pending";
};

type PaymentReportJsonResponse = {
  status?: number;
  message?: string;
  body?: Array<{
    data?: PaymentReportApiRow[];
    totalCounts?: number[];
  }>;
};

export type BankListItem = { code?: string; name?: string; bankName?: string };

type BankListResponse = {
  status?: number;
  body?: {
    fromBankList?: BankListItem[];
    branchList?: unknown;
    toBankList?: BankListItem[];
  };
};

function formatDateYmd(date: string | number | Date | undefined): string {
  if (date === undefined || date === null) return "NA";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
}

export function mapPaymentReportRows(rows: PaymentReportApiRow[]): PaymentReportRow[] {
  return rows.map((payment) => {
    const row: PaymentReportRow = { ...payment };
    row.lastUpdatedAt = formatDateYmd(payment.lastUpdatedAt as string | number | undefined);
    row.paymentDate = payment.paymentDate
      ? formatDateYmd(payment.paymentDate as string | number)
      : "N/A";
    row.company = payment.compCode === "01" ? "Tradekings" : "Homecare";
    if (payment.paymentDetails?.length) {
      let total = 0;
      for (const d of payment.paymentDetails) {
        total += Number(d.amount ?? 0);
      }
      row.amount = total;
    }
    return row;
  });
}

export async function fetchPaymentReport(
  query: PaymentReportQuery,
): Promise<{ rows: PaymentReportRow[]; total: number }> {
  const params: Record<string, string> = {
    skip: query.skip,
    limit: query.limit,
  };
  if (query.searchKey) params.searchKey = query.searchKey;
  if (query.externalId) params.externalId = query.externalId;
  if (query.status) params.status = query.status;

  const res = await apiService.get<PaymentReportJsonResponse>(ENDPOINTS.user.paymentReport, {
    params,
  });
  const first = res?.body?.[0];
  const raw = first?.data ?? [];
  const total = Number(first?.totalCounts?.[0] ?? 0);
  return { rows: mapPaymentReportRows(raw), total };
}

export async function fetchBankList(): Promise<{
  fromBankList: BankListItem[];
  toBankList: BankListItem[];
}> {
  const res = await apiService.get<BankListResponse>(ENDPOINTS.user.listBank);
  const body = res?.body;
  return {
    fromBankList: body?.fromBankList ?? [],
    toBankList: body?.toBankList ?? [],
  };
}

export async function verifyPaymentRequest(payload: {
  paymentId: string;
  toBank: string;
}): Promise<{ message?: string; status?: number }> {
  return apiService.post<{ message?: string; status?: number }>(
    ENDPOINTS.user.paymentVerify,
    payload,
  );
}
