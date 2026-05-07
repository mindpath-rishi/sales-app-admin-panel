"use client";

import { useCallback } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { ROUTES } from "@/core/utils/constants";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { OrderDetailCard } from "@/features/orders/components/OrderDetailCard";
import { OrderListFilters } from "@/features/orders/components/OrderListFilters";
import { OrderListTable } from "@/features/orders/components/OrderListTable";
import { useOrderDetail } from "@/features/orders/hooks/useOrderDetail";
import { useOrderList } from "@/features/orders/hooks/useOrderList";
import type { OrderListItem } from "@/features/orders/services/order.service";

/** Same column order as Angular `exportOrdersToExcel` (Order Total last). */
const ORDER_EXPORT_HEADERS = [
  "OrderId",
  "OrderDate",
  "CustomerName",
  "CustomerCode",
  "Country",
  "ProductName",
  "ProductCode",
  "ProductSysCode",
  "Price",
  "Quantity",
  "SubTotal",
  "OrderTotal",
] as const;

function parseOrderTotal(order: OrderListItem): number {
  const v = order.orderTotal;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v != null && typeof v !== "object") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

/** Array-of-arrays for `aoa_to_sheet` so headers and Order Total column are always present. */
function buildExportSheetRows(list: OrderListItem[]): (string | number | Date)[][] {
  const rows: (string | number | Date)[][] = [Array.from(ORDER_EXPORT_HEADERS)];

  for (const order of list) {
    const products = order.productList ?? [];
    if (!products.length) continue;

    const orderTotalValue = parseOrderTotal(order);
    let isPrimaryInformationSet = false;

    for (const product of products) {
      const price = Number(product.price);
      const qty = Number(product.quantity);
      const safePrice = Number.isFinite(price) ? price : 0;
      const safeQty = Number.isFinite(qty) ? qty : 0;
      const subTotal = safeQty * safePrice;

      rows.push([
        isPrimaryInformationSet ? "*" : (order.orderId ?? ""),
        isPrimaryInformationSet ? "*" : new Date(order.lastUpdatedAt),
        isPrimaryInformationSet ? "*" : (order.userDetail?.name ?? "NA"),
        isPrimaryInformationSet ? "*" : (order.userDetail?.externalId ?? "NA"),
        isPrimaryInformationSet ? "*" : (order.userDetail?.country ?? "NA"),
        product.productDetail?.name ?? "NA",
        product.productDetail?.productCode ?? "NA",
        product.productSysCode ?? "NA",
        safePrice,
        safeQty,
        subTotal,
        isPrimaryInformationSet ? "*" : orderTotalValue,
      ]);

      isPrimaryInformationSet = true;
    }
  }

  return rows;
}

export default function OrdersPage() {
  return (
    <RouteGuard>
      <Suspense fallback={null}>
        <OrdersPageContent />
      </Suspense>
    </RouteGuard>
  );
}

function OrdersPageContent() {
  const searchParams = useSearchParams();
  const detailId = searchParams.get("id");
  const { order, loading: detailLoading, error: detailError } = useOrderDetail(detailId);

  const {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    search,
    status,
    salesmanCode,
    salesmen,
    setPage,
    setPageSize,
    setSearch,
    setStatus,
    setSalesmanCode,
    pageSizeOptions,
  } = useOrderList();

  const handleExport = useCallback(async () => {
    const aoa = buildExportSheetRows(list);
    if (aoa.length <= 1) return;
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    const timestamp = dayjs().format("YYYY-MM-DD_HH-mm");
    XLSX.writeFile(wb, `orders_${timestamp}.xlsx`);
  }, [list]);

  return (
    <OrdersLayout>
      {detailId ? (
        <div className="space-y-4">
          {detailError && (
            <div className="space-y-4">
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
                {detailError}
              </div>
              <Link
                href={ROUTES.orders}
                className="text-sm font-medium text-[var(--brand)] hover:underline"
              >
                ← Back to Orders
              </Link>
            </div>
          )}
          {!detailError && !detailLoading && !order && (
            <div className="space-y-4">
              <p className="text-[var(--text-muted)]">Order not found.</p>
              <Link
                href={ROUTES.orders}
                className="text-sm font-medium text-[var(--brand)] hover:underline"
              >
                ← Back to Orders
              </Link>
            </div>
          )}
          {!detailError && (detailLoading || order) && (
            <OrderDetailCard order={order ?? ({} as never)} loading={detailLoading} />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}
          <OrderListFilters
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            salesmanCode={salesmanCode}
            onSalesmanCodeChange={setSalesmanCode}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            pageSizeOptions={pageSizeOptions}
            salesmen={salesmen}
            onExport={handleExport}
            exportDisabled={loading || list.length === 0}
          />
          <OrderListTable
            dataSource={list}
            loading={loading}
            pagination={{
              current: page,
              pageSize,
              total,
              onChange: (p, size) => {
                setPage(p);
                if (size !== pageSize) setPageSize(size);
              },
            }}
          />
        </div>
      )}
    </OrdersLayout>
  );
}
