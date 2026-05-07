"use client";

import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import type { OrderListItem } from "@/features/orders/services/order.service";
import { ROUTES } from "@/core/utils/constants";
import { getOrderStatusBadgeClass } from "@/features/orders/utils/orderStatusBadge";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

type OrderListTableProps = {
  dataSource: OrderListItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
};

function formatDate(val: number | string | undefined): string {
  if (val == null) return "NA";
  const d = typeof val === "number" ? val : new Date(val).getTime();
  return dayjs(d).isValid() ? dayjs(d).format("YYYY-MM-DD") : String(val);
}

export function OrderListTable({ dataSource, loading, pagination }: OrderListTableProps) {
  const router = useRouter();

  const columns: ColumnsType<OrderListItem> = [
    {
      title: "Order ID",
      dataIndex: "orderId",
      key: "orderId",
      render: (val: string, row: OrderListItem) => (
        <button
          type="button"
          onClick={() => router.push(`${ROUTES.orders}?id=${encodeURIComponent(row._id)}`)}
          className="text-left font-medium text-[var(--brand)] hover:underline"
        >
          {val ?? "—"}
        </button>
      ),
    },
    {
      title: "Date",
      dataIndex: "lastUpdatedAt",
      key: "lastUpdatedAt",
      render: (val: number | string) => formatDate(val),
    },
    {
      title: "Invoiced",
      dataIndex: "invoiced",
      key: "invoiced",
      render: (val: boolean | string | undefined) => (val != null ? String(val) : "NA"),
    },
    {
      title: "Customer",
      key: "customer",
      render: (_, row) => row.userDetail?.name ?? "NA",
    },
    {
      title: "Salesman",
      dataIndex: "salesmanName",
      key: "salesmanName",
      render: (val: string | undefined) => val ?? "NA",
    },
    { title: "Province", dataIndex: "province", key: "province", render: (v: string) => v ?? "—" },
    {
      title: "Amount",
      dataIndex: "orderTotal",
      key: "orderTotal",
      render: (v: number) => (typeof v === "number" ? formatNumberUS2(v) : "—"),
    },
    {
      title: "Reward Points",
      dataIndex: "totalTkPoints",
      key: "totalTkPoints",
      render: (v: number | undefined) => (v != null ? formatNumberUS2(v) : "—"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (val: string) => {
        const className = getOrderStatusBadgeClass(val);

        if (!className) return val;

        return (
          <span className={`${className} inline-flex items-center gap-1.5`}>
            <span className="status-badge-dot" />
            <span>{val}</span>
          </span>
        );
      },
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<OrderListItem>
        size="small"
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        rowKey={(row) => row._id}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
          showTotal: (t) => `Total ${t} orders`,
          onChange: pagination.onChange,
        }}
        locale={{ emptyText: "No orders found." }}
      />
    </div>
  );
}
