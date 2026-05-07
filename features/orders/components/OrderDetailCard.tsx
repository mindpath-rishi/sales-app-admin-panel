"use client";

import { Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import Link from "next/link";
import dayjs from "dayjs";
import type { OrderListItem } from "@/features/orders/services/order.service";
import { ROUTES } from "@/core/utils/constants";
import { getOrderStatusBadgeClass } from "@/features/orders/utils/orderStatusBadge";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

type OrderDetailCardProps = {
  order: OrderListItem;
  loading?: boolean;
};

function formatDate(val: number | string | undefined): string {
  if (val == null) return "NA";
  const d = typeof val === "number" ? val : new Date(val).getTime();
  return dayjs(d).isValid() ? dayjs(d).format("YYYY-MM-DD") : String(val);
}

export function OrderDetailCard({ order, loading }: OrderDetailCardProps) {
  if (loading || !order) {
    return (
      <div className="flex items-center justify-center py-12 text-neutral-500 dark:text-neutral-400">
        Loading order...
      </div>
    );
  }

  const productList = order.productList ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href={ROUTES.orders}>
            <Button type="text" icon={<ArrowLeftOutlined />} className="flex items-center gap-1">
              Back
            </Button>
          </Link>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Order Details</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <p className="mb-3 font-mono text-sm font-medium text-[var(--brand)]">{order.orderId}</p>
          <table className="w-full text-sm">
            <tbody className="[&_tr]:border-b [&_tr]:border-neutral-200 dark:[&_tr]:border-neutral-700">
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Date</td>
                <td className="py-1.5 text-right">{formatDate(order.lastUpdatedAt)}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">ERP Order No</td>
                <td className="py-1.5 text-right">{order.erpOrderNo ?? "NA"}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">ERP Order Date</td>
                <td className="py-1.5 text-right">{formatDate(order.erpOrderDate)}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">ERP Invoice No</td>
                <td className="py-1.5 text-right">{order.erpInvoiceNo ?? "NA"}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">ERP Invoice Date</td>
                <td className="py-1.5 text-right">{formatDate(order.erpInvoiceDate)}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Customer</td>
                <td className="py-1.5 text-right">{order.userDetail?.name ?? "NA"}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Salesman</td>
                <td className="py-1.5 text-right">{order.salesmanName ?? "NA"}</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Province</td>
                <td className="py-1.5 text-right">
                  {order.userDetail?.country ? `${order.userDetail.country} [${order.province}]` : order.province ?? "NA"}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Order Total</td>
                <td className="py-1.5 text-right font-medium">{formatNumberUS2(order.orderTotal)} ZMW</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Total Net Weight</td>
                <td className="py-1.5 text-right">{formatNumberUS2(order.totalNetWeight)} tonnage</td>
              </tr>
              <tr>
                <td className="py-1.5 text-[var(--text-muted)]">Status</td>
                <td className="py-1.5 text-right">
                  {(() => {
                    const className = getOrderStatusBadgeClass(order.status);

                    if (!className) return order.status ?? "NA";

                    return (
                      <span className={`${className} inline-flex items-center gap-1.5`}>
                        <span className="status-badge-dot" />
                        <span>{order.status}</span>
                      </span>
                    );
                  })()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800">
                  <th className="px-4 py-2 text-left font-medium text-[var(--text-primary)]">Name</th>
                  <th className="px-4 py-2 text-right font-medium text-[var(--text-primary)]">Price</th>
                  <th className="px-4 py-2 text-right font-medium text-[var(--text-primary)]">Sub-Total</th>
                  <th className="px-4 py-2 text-right font-medium text-[var(--text-primary)]">Net Weight</th>
                  <th className="px-4 py-2 text-right font-medium text-[var(--text-primary)]">Qty</th>
                </tr>
              </thead>
              <tbody>
                {productList.map((item, idx) => (
                  <tr
                    key={item.productId + String(idx)}
                    className="border-b border-neutral-100 dark:border-neutral-800"
                  >
                    <td className="px-4 py-2 text-[var(--text-primary)]">
                      {item.productDetail?.name ?? "NA"}
                    </td>
                    <td className="px-4 py-2 text-right">{formatNumberUS2(item.price)} ZMW</td>
                    <td className="px-4 py-2 text-right">
                      {formatNumberUS2(Number(item.price) * Number(item.quantity))} ZMW
                    </td>
                    <td className="px-4 py-2 text-right">
                      {item.netWeight != null
                        ? `${formatNumberUS2(Number(item.netWeight) * Number(item.quantity))} Kg`
                        : "—"}
                    </td>
                    <td className="px-4 py-2 text-right">{formatNumberUS2(item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {productList.length === 0 && (
            <div className="py-8 text-center text-[var(--text-muted)]">No line items.</div>
          )}
        </div>
      </div>
    </div>
  );
}
