"use client";

import { Input, Select, Button } from "antd";
import { SearchOutlined, UserAddOutlined } from "@ant-design/icons";
import { EXECUTIVE_USER_TYPE_VALUES } from "@/features/executives/constants/executiveUserTypes";
import type { ProvinceItem } from "@/features/executives/services/executive.service";

type ExecutiveListFiltersProps = {
  search: string;
  onSearchChange: (v: string) => void;
  province: string;
  onProvinceChange: (v: string) => void;
  userType: string;
  onUserTypeChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];
  provinces: ProvinceItem[];
  onAddExecutive: () => void;
};

function provinceLabel(p: ProvinceItem): string {
  return (p.province ?? p.name ?? p._id ?? "") as string;
}

function provinceValue(p: ProvinceItem): string {
  return (p.province ?? p.name ?? p._id ?? "") as string;
}

export function ExecutiveListFilters({
  search,
  onSearchChange,
  province,
  onProvinceChange,
  userType,
  onUserTypeChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  provinces,
  onAddExecutive,
}: ExecutiveListFiltersProps) {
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

  const userTypeOptions = [
    { value: "all", label: "All User Type" },
    ...EXECUTIVE_USER_TYPE_VALUES.map((value) => ({ value, label: value })),
  ];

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
        placeholder="User type"
        value={userType || "all"}
        onChange={(v) => onUserTypeChange(v ?? "all")}
        options={userTypeOptions}
        className="min-w-[200px]"
        allowClear={false}
      />
      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(v)}
        options={pageSizeSelectOptions}
        className="min-w-[120px]"
      />
      <Button
        icon={<UserAddOutlined />}
        className="ml-auto rounded-lg px-4 py-2 text-sm font-medium"
        onClick={onAddExecutive}
      >
        Add Executive
      </Button>
    </div>
  );
}
