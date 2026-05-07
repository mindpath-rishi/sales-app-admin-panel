"use client";

import { Table, Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ChildCategoryItem } from "@/features/category/services/category.service";

type ChildCategoryTableProps = {
  dataSource: ChildCategoryItem[];
  loading: boolean;
  parentId: string;
  onEdit: (row: ChildCategoryItem) => void;
  onDelete: (row: ChildCategoryItem) => void;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
};

export function ChildCategoryTable({
  dataSource,
  loading,
  parentId,
  onEdit,
  onDelete,
  pagination,
}: ChildCategoryTableProps) {
  const columns: ColumnsType<ChildCategoryItem> = [
    {
      title: "Category Name",
      dataIndex: "name",
      key: "name",
      render: (v: string) => v ?? "—",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, row) => (
        <span className="flex items-center gap-1">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            aria-label="Edit"
            onClick={() => onEdit(row)}
          />
          <Button
            type="text"
            size="small"
            icon={<DeleteOutlined />}
            aria-label="Delete"
            onClick={() => onDelete(row)}
          />
        </span>
      ),
    },
  ];

  if (!parentId) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 flex items-center justify-center py-12 text-[var(--text-muted)]">
        Select a parent category to view child categories.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<ChildCategoryItem>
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
          showTotal: (t) => `Total ${t} categories`,
          onChange: pagination.onChange,
        }}
        locale={{ emptyText: "No child categories found." }}
      />
    </div>
  );
}
