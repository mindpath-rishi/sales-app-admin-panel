"use client";

import { Input, Select, Button } from "antd";
import { SearchOutlined, DownloadOutlined } from "@ant-design/icons";
import type { SalesmanItem } from "@/features/orders/services/order.service";

type OrderListFiltersProps = {
  search: string;
  onSearchChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  salesmanCode: string;
  onSalesmanCodeChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];
  salesmen: SalesmanItem[];
  onExport: () => void;
  exportDisabled: boolean;
};

const STATUS_OPTIONS = [
  { value: "all", label: "All Order Status" },
  { value: "recieved", label: "Received" },
  { value: "in-progress", label: "In Progress" },
  { value: "cancel", label: "Cancel" },
  { value: "Billed", label: "Billed" },
];

export function OrderListFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  salesmanCode,
  onSalesmanCodeChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  salesmen,
  onExport,
  exportDisabled,
}: OrderListFiltersProps) {
  const salesmanOptions = [
    { value: "all", label: "All Salesman" },
    ...salesmen.map((s) => ({
      value: s.externalId,
      label: `${s.externalId} - ${s.name}`,
    })),
  ];

  const pageSizeSelectOptions = pageSizeOptions.map((n) => ({
    value: n,
    label: `${n} rows`,
  }));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Input
        placeholder="Search by Order ID"
        prefix={<SearchOutlined className="text-neutral-400" />}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        allowClear
        className="max-w-xs rounded-lg border-[var(--border)]"
      />
      {salesmen.length > 0 && (
        <Select
          placeholder="Choose a Salesman"
          value={salesmanCode || "all"}
          onChange={(v) => onSalesmanCodeChange(v ?? "all")}
          options={salesmanOptions}
          className="min-w-[200px]"
          allowClear={false}
        />
      )}
      <Select
        placeholder="Choose Order Status"
        value={status || "all"}
        onChange={(v) => onStatusChange(v ?? "all")}
        options={STATUS_OPTIONS}
        className="min-w-[180px]"
        allowClear={false}
      />
      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(v)}
        options={pageSizeSelectOptions}
        className="min-w-[120px]"
      />
      <Button
        type="primary"
        icon={<DownloadOutlined />}
        onClick={onExport}
        disabled={exportDisabled}
        className="ml-auto"
      >
        Export to Excel
      </Button>
    </div>
  );
}
