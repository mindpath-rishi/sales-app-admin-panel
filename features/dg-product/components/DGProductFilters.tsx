"use client";

import { Button, Input, Select } from "antd";
import {
  DownloadOutlined,
  PlusOutlined,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import type { ParentCategoryItem, ChildCategoryItem } from "@/features/category/services/category.service";

export type DgBrandFilterValue = "all" | "dg" | "comp";

type DGProductFiltersProps = {
  search: string;
  onSearchChange: (v: string) => void;

  parents: ParentCategoryItem[];
  parentId: string;
  onParentChange: (id: string) => void;

  childCategories: ChildCategoryItem[];
  subCategory: string;
  onSubCategoryChange: (name: string) => void;

  brand: DgBrandFilterValue;
  onBrandChange: (v: DgBrandFilterValue) => void;

  pageSize: number;
  onPageSizeChange: (v: number) => void;
  pageSizeOptions: number[];

  onAddNewDg: () => void;
  onDownload: () => void;
  downloadDisabled?: boolean;
  downloadLoading?: boolean;
  onOpenUploadDg: () => void;
  onOpenUploadComp: () => void;
};

export function DGProductFilters({
  search,
  onSearchChange,
  parents,
  parentId,
  onParentChange,
  childCategories,
  subCategory,
  onSubCategoryChange,
  brand,
  onBrandChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions,
  onAddNewDg,
  onDownload,
  downloadDisabled = false,
  downloadLoading = false,
  onOpenUploadDg,
  onOpenUploadComp,
}: DGProductFiltersProps) {
  const parentOptions = [
    { value: "", label: "All" },
    ...parents.map((p) => ({ value: p._id, label: p.name })),
  ];

  const childOptions = parentId
    ? [
        { value: "", label: "All" },
        ...childCategories.map((c) => ({ value: c.name, label: c.name })),
      ]
    : [];

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Input
        placeholder="Search by Product Name"
        prefix={<SearchOutlined className="text-neutral-400" />}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        allowClear
        className="max-w-xs rounded-lg border-[var(--border)]"
      />

      <Select
        placeholder="Choose Product Category"
        value={parentId === "" ? "" : parentId}
        onChange={(v) => onParentChange(String(v))}
        options={parentOptions}
        className="min-w-[220px]"
      />

      <Select
        placeholder="Choose Sub Category"
        value={parentId ? (subCategory === "" ? "" : subCategory || undefined) : undefined}
        onChange={(v) => onSubCategoryChange(v === undefined ? "" : String(v))}
        options={childOptions}
        className="min-w-[220px]"
        disabled={!parentId}
      />

      <Select<DgBrandFilterValue>
        placeholder="Choose Brand"
        value={brand}
        onChange={(v) => onBrandChange(v)}
        className="min-w-[180px]"
        options={[
          { value: "all", label: "All" },
          { value: "dg", label: "Dairy Gold" },
          { value: "comp", label: "Competition" },
        ]}
      />

      <Select
        value={pageSize}
        onChange={(v) => onPageSizeChange(Number(v))}
        options={pageSizeOptions.map((n) => ({ value: n, label: `${n} rows` }))}
        className="min-w-[120px]"
      />

      <Button type="primary" icon={<PlusOutlined />} onClick={onAddNewDg} className="ml-auto">
        Add New DG
      </Button>
      <Button
        type="primary"
        icon={<UploadOutlined />}
        onClick={onOpenUploadComp}
      >
        Upload Comp
      </Button>
      <Button
        type="primary"
        icon={<UploadOutlined />}
        onClick={onOpenUploadDg}
      >
        Upload DG
      </Button>
      <Button
        type="primary"
        icon={<DownloadOutlined />}
        onClick={onDownload}
        disabled={downloadDisabled}
        loading={downloadLoading}
      >
        Download DG & Comp
      </Button>
    </div>
  );
}
