"use client";

import { Input, Select, Button } from "antd";
import { SearchOutlined, PlusOutlined, UploadOutlined } from "@ant-design/icons";

type ParentCategoryFiltersProps = {
  search: string;
  onSearchChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];
  onAddNew: () => void;
  onUpload?: () => void;
};

export function ParentCategoryFilters({
  search,
  onSearchChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  onAddNew,
  onUpload,
}: ParentCategoryFiltersProps) {
  const pageSizeSelectOptions = pageSizeOptions.map((n) => ({
    value: n,
    label: `${n} rows`,
  }));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Input
        placeholder="Search"
        prefix={<SearchOutlined className="text-neutral-400" />}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        allowClear
        className="max-w-xs rounded-lg border-[var(--border)]"
      />
      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(v)}
        options={pageSizeSelectOptions}
        className="min-w-[120px]"
      />
      <div className="ml-auto flex items-center gap-2">
        {onUpload && (
          <Button icon={<UploadOutlined />} onClick={onUpload}>
            Upload Category
          </Button>
        )}
        <Button icon={<PlusOutlined />} onClick={onAddNew}>
          + Add New
        </Button>
      </div>
    </div>
  );
}
