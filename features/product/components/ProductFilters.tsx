"use client";

import { Button, Input, Select } from "antd";
import {
  DownloadOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { ParentCategoryItem, ChildCategoryItem } from "@/features/category/services/category.service";

type ProductFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;

  parents: ParentCategoryItem[];
  selectedParentId: string;
  onParentChange: (id: string) => void;

  childCategories: ChildCategoryItem[];
  selectedChildId: string;
  onChildChange: (id: string) => void;

  pageSize: number;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions: number[];

  onAddNew?: () => void;
  onExportClick?: () => void;
  onUpdateClick?: () => void;
  bulkActionLoading?: boolean;
  addDisabled?: boolean;
};

export function ProductFilters({
  search,
  onSearchChange,
  parents,
  selectedParentId,
  onParentChange,
  childCategories,
  selectedChildId,
  onChildChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  onAddNew,
  onExportClick,
  onUpdateClick,
  bulkActionLoading = false,
  addDisabled = false,
}: ProductFiltersProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search"
          prefix={<SearchOutlined className="text-neutral-400" />}
          value={search}
          allowClear
          onChange={(e) => onSearchChange(e.target.value)}
          className="max-w-xs rounded-lg border-[var(--border)]"
        />

        <Select
          placeholder="Choose Parent Category"
          value={selectedParentId || undefined}
          onChange={(v) => onParentChange(String(v))}
          options={parents.map((p) => ({ value: p._id, label: p.name }))}
          className="min-w-[220px]"
          allowClear={false}
        />

        <Select
          placeholder="Choose Child Category"
          value={selectedChildId || undefined}
          onChange={(v) => onChildChange(String(v))}
          options={childCategories.map((c) => ({ value: c._id, label: c.name }))}
          className="min-w-[220px]"
          allowClear={false}
          disabled={!selectedParentId}
        />

        <Select
          value={pageSize}
          onChange={(v) => onPageSizeChange(Number(v))}
          options={pageSizeOptions.map((n) => ({ value: n, label: `${n} rows` }))}
          className="min-w-[120px]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onAddNew && (
          <Button type="primary" icon={<PlusOutlined />} onClick={onAddNew} disabled={addDisabled || bulkActionLoading}>
            Add New
          </Button>
        )}
        {onExportClick && (
          <Button
            icon={<DownloadOutlined />}
            onClick={onExportClick}
            loading={bulkActionLoading}
            disabled={bulkActionLoading}
          >
            Export
          </Button>
        )}
        {onUpdateClick && (
          <Button
            icon={<EditOutlined />}
            onClick={onUpdateClick}
            loading={bulkActionLoading}
            disabled={bulkActionLoading}
          >
            Update
          </Button>
        )}
      </div>
    </div>
  );
}
