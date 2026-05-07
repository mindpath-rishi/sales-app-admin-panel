"use client";

import { Button, Dropdown, Table, type MenuProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { ProductItem } from "@/features/product/types/product.types";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

type ProductTableProps = {
  dataSource: ProductItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onEdit: (row: ProductItem) => void;
  onDelete: (row: ProductItem) => void;
};

export function ProductTable({ dataSource, loading, pagination, onEdit, onDelete }: ProductTableProps) {
  const columns: ColumnsType<ProductItem> = [
    {
      title: "Code",
      dataIndex: "productCode",
      key: "productCode",
      render: (v: unknown) => (v ? String(v) : "NA"),
    },
    { title: "Sys Code", dataIndex: "productSysCode", key: "productSysCode" },
    { title: "Price Type", dataIndex: "priceType", key: "priceType" },
    { title: "Name", dataIndex: "name", key: "name" },
    {
      title: "Weight",
      dataIndex: "netWeight",
      key: "netWeight",
      render: (v: unknown) => formatNumberUS2(v),
    },
    {
      title: "Case Size",
      dataIndex: "currentCaseSize",
      key: "currentCaseSize",
      render: (v: unknown) => formatNumberUS2(v),
    },
    { title: "Unit", dataIndex: "unit", key: "unit", render: (v: unknown) => (v ? String(v) : "NA") },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (v: unknown) => `${formatNumberUS2(v)} ZMW`,
    },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, row) => {
        const items: MenuProps["items"] = [
          { key: "edit", label: "Edit" },
          { key: "delete", label: "Delete" },
        ];
        return (
          <Dropdown
            menu={{
              items,
              onClick: ({ key }) => {
                if (key === "edit") onEdit(row);
                if (key === "delete") onDelete(row);
              },
            }}
            trigger={["click"]}
          >
            <Button size="small">Actions</Button>
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<ProductItem>
        size="small"
        rowKey={(r) => r._id}
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
          showTotal: (t) => `Total ${t} products`,
          onChange: pagination.onChange,
        }}
        locale={{ emptyText: "No products found." }}
      />
    </div>
  );
}

