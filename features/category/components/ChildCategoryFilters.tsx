"use client";

import { Input, Select, Button } from "antd";
import { SearchOutlined, PlusOutlined } from "@ant-design/icons";
import type { ParentCategoryItem } from "@/features/category/services/category.service";

type ChildCategoryFiltersProps = {
  parentId: string;
  onParentIdChange: (id: string) => void;
  parents: ParentCategoryItem[];
  parentsLoading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];
  onAddNew: () => void;
};

export function ChildCategoryFilters({
  parentId,
  onParentIdChange,
  parents,
  parentsLoading,
  search,
  onSearchChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  onAddNew,
}: ChildCategoryFiltersProps) {
  const parentOptions = [
    { value: "", label: "Select parent category" },
    ...parents.map((p) => ({ value: p._id, label: p.name ?? p._id })),
  ];

  const pageSizeSelectOptions = pageSizeOptions.map((n) => ({
    value: n,
    label: `${n} rows`,
  }));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Select
        placeholder="Parent category"
        value={parentId || undefined}
        onChange={(v) => onParentIdChange(v ?? "")}
        options={parentOptions}
        className="min-w-[200px]"
        allowClear
        loading={parentsLoading}
      />
      <Input
        placeholder="Search"
        prefix={<SearchOutlined className="text-neutral-400" />}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        allowClear
        className="max-w-xs rounded-lg border-[var(--border)]"
        disabled={!parentId}
      />
      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(v)}
        options={pageSizeSelectOptions}
        className="min-w-[120px]"
        disabled={!parentId}
      />
      <Button icon={<PlusOutlined />} className="ml-auto" onClick={onAddNew} disabled={!parentId}>
        + Add New
      </Button>
    </div>
  );
}
