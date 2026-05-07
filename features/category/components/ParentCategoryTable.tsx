"use client";

import { Table, Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ParentCategoryItem } from "@/features/category/services/category.service";

type ParentCategoryTableProps = {
  dataSource: ParentCategoryItem[];
  loading: boolean;
  onEdit: (row: ParentCategoryItem) => void;
  onDelete: (row: ParentCategoryItem) => void;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
};

export function ParentCategoryTable({
  dataSource,
  loading,
  pagination,
  onEdit,
  onDelete,
}: ParentCategoryTableProps) {
  const columns: ColumnsType<ParentCategoryItem> = [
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

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<ParentCategoryItem>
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
        locale={{ emptyText: "No parent categories found." }}
      />
    </div>
  );
}
