"use client";

import { Input, Select, Button } from "antd";
import { FileExcelOutlined, SearchOutlined, UserAddOutlined } from "@ant-design/icons";
import type { ProvinceItem } from "@/features/customers/services/customer.service";

type CustomerListFiltersProps = {
  search: string;
  onSearchChange: (v: string) => void;
  province: string;
  onProvinceChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];
  provinces: ProvinceItem[];
  /** When omitted, Export Customer is hidden (e.g. non–ADMINHO). */
  onExportCustomers?: () => void;
  onUpdateStatus?: () => void;
  canAddCustomer: boolean;
  onAddCustomer: () => void;
};

function provinceLabel(p: ProvinceItem): string {
  return (p.province ?? p.name ?? p._id ?? "") as string;
}

function provinceValue(p: ProvinceItem): string {
  return (p.province ?? p.name ?? p._id ?? "") as string;
}

export function CustomerListFilters({
  search,
  onSearchChange,
  province,
  onProvinceChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  provinces,
  onExportCustomers,
  onUpdateStatus,
  onAddCustomer,
  canAddCustomer,
}: CustomerListFiltersProps) {
  const provinceOptions = [
    { value: "all", label: "All Provinces" },
    ...provinces.map((p) => ({
      value: provinceValue(p),
      label: provinceLabel(p),
    })),
  ];

  const pageSizeSelectOptions = pageSizeOptions.map((n) => ({
    value: n,
    label: `${n} rows`,
  }));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Input
        placeholder="Search by name"
        prefix={<SearchOutlined className="text-neutral-400" />}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        allowClear
        className="max-w-xs rounded-lg border-[var(--border)]"
      />
      <Select
        placeholder="Province"
        value={province || "all"}
        onChange={(v) => onProvinceChange(v ?? "all")}
        options={provinceOptions}
        className="min-w-[180px]"
        allowClear={false}
      />
      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(v)}
        options={pageSizeSelectOptions}
        className="min-w-[120px]"
      />
      <div className="ml-auto flex flex-wrap items-center gap-3">
        {onExportCustomers && (
          <Button
            icon={<FileExcelOutlined />}
            className="rounded-lg px-4 py-2 text-sm font-medium"
            onClick={onExportCustomers}
          >
            Export Customer
          </Button>
        )}
        {onUpdateStatus && (
          <Button
            icon={<FileExcelOutlined />}
            className="rounded-lg px-4 py-2 text-sm font-medium"
            onClick={onUpdateStatus}
          >
            Update Status
          </Button>
        )}
        {canAddCustomer && (
          <Button
            icon={<UserAddOutlined />}
            className="rounded-lg px-4 py-2 text-sm font-medium"
            onClick={onAddCustomer}
          >
            Add Customer
          </Button>
        )}
      </div>
    </div>
  );
}
