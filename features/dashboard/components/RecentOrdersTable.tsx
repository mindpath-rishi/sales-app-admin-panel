"use client";

import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import type { RecentOrderItem } from "@/features/dashboard/services/dashboard.service";
import { getOrderStatusBadgeClass } from "@/features/orders/utils/orderStatusBadge";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

type RecentOrdersTableProps = {
  data: RecentOrderItem[];
  loading?: boolean;
};

export function RecentOrdersTable({ data, loading }: RecentOrdersTableProps) {
  const columns: ColumnsType<RecentOrderItem> = [
    { title: "Order ID", dataIndex: "orderId", key: "orderId" },
    {
      title: "Date",
      dataIndex: "lastUpdatedAt",
      key: "lastUpdatedAt",
      render: (ts: number) => (ts ? dayjs(ts).format("YYYY-MM-DD") : "-"),
    },
    { title: "Customer", dataIndex: "customerName", key: "customerName" },
    {
      title: "Total",
      dataIndex: "orderTotal",
      key: "orderTotal",
      render: (value?: number) => (typeof value === "number" ? formatNumberUS2(value) : "-"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: string) => {
        const className = getOrderStatusBadgeClass(value);

        if (!className) return value;

        return (
          <span className={`${className} inline-flex items-center gap-1.5`}>
            <span className="status-badge-dot" />
            <span>{value}</span>
          </span>
        );
      },
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="mb-4 text-sm font-medium text-neutral-700 dark:text-neutral-200">
        Recent Orders
      </h2>
      <Table<RecentOrderItem>
        size="small"
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey={(row) => row.orderId}
        pagination={false}
        locale={{
          emptyText: "No recent orders for this period.",
        }}
      />
    </div>
  );
}
