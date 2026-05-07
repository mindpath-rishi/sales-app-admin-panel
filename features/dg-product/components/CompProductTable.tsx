"use client";

import { Button, Dropdown, Table, type MenuProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";

type CompProductTableProps = {
  dataSource: DgCompProductItem[];
  loading: boolean;
  onEditComp: (row: DgCompProductItem) => void;
  onDeleteComp: (row: DgCompProductItem) => void;
};

export function CompProductTable({ dataSource, loading, onEditComp, onDeleteComp }: CompProductTableProps) {
  const columns: ColumnsType<DgCompProductItem> = [
    {
      title: "Brand",
      key: "brand",
      render: (_: unknown, row) => row.brand ?? row.BRAND ?? "NA",
    },
    { title: "Master Code", dataIndex: "masterCode", key: "masterCode" },
    { title: "Product Name", dataIndex: "productName", key: "productName" },
    { title: "Product Code", dataIndex: "productCode", key: "productCode" },
    { title: "Parent Category", dataIndex: "productCategory", key: "productCategory" },
    { title: "Child Category", dataIndex: "subCategory", key: "subCategory" },
    { title: "Case Size", dataIndex: "caseSize", key: "caseSize" },
    { title: "Unit Size", dataIndex: "unitSize", key: "unitSize" },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, row) => {
        const items: MenuProps["items"] = [
          { key: "edit", label: "EDIT COMP" },
          { key: "delete", label: "DELETE COMP" },
        ];
        return (
          <Dropdown
            menu={{
              items,
              onClick: ({ key }) => {
                if (key === "edit") onEditComp(row);
                if (key === "delete") onDeleteComp(row);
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
      <Table<DgCompProductItem>
        size="small"
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        rowKey={(row) => row.productCode ?? `${row.masterCode}-${row.productName}`}
        pagination={false}
        locale={{ emptyText: "No products found." }}
      />
    </div>
  );
}
