"use client";

import { Button, Dropdown, Table, type MenuProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";

type DGProductTableProps = {
  dataSource: DgCompProductItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onViewComp: (row: DgCompProductItem) => void;
  onAddComp: (row: DgCompProductItem) => void;
  onEditDg: (row: DgCompProductItem) => void;
  onDeleteDg: (row: DgCompProductItem) => void;
};

function isDgRowActionsDisabled(row: DgCompProductItem): boolean {
  return row.isDGproduct === "N";
}

export function DGProductTable({
  dataSource,
  loading,
  pagination,
  onViewComp,
  onAddComp,
  onEditDg,
  onDeleteDg,
}: DGProductTableProps) {
  const columns: ColumnsType<DgCompProductItem> = [
    {
      title: "Brand",
      key: "brand",
      render: (_: unknown, row) => row.brand ?? row.BRAND ?? "NA",
    },
    { title: "Master Code", dataIndex: "masterCode", key: "masterCode" },
    { title: "Product Name", dataIndex: "productName", key: "productName" },
    { title: "Product Code", dataIndex: "productCode", key: "productCode" },
    { title: "Product Category", dataIndex: "productCategory", key: "productCategory" },
    { title: "Sub Category", dataIndex: "subCategory", key: "subCategory" },
    { title: "Case Size", dataIndex: "caseSize", key: "caseSize" },
    { title: "Unit Size", dataIndex: "unitSize", key: "unitSize" },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, row) => {
        const disabled = isDgRowActionsDisabled(row);
        const items: MenuProps["items"] = [
          { key: "viewComp", label: "VIEW COMP" },
          { key: "addComp", label: "ADD COMP" },
          { key: "editDg", label: "EDIT DG" },
          { key: "deleteDg", label: "DELETE DG" },
        ];
        return (
          <Dropdown
            menu={{
              items,
              onClick: ({ key }) => {
                if (disabled) return;
                if (key === "viewComp") onViewComp(row);
                if (key === "addComp") onAddComp(row);
                if (key === "editDg") onEditDg(row);
                if (key === "deleteDg") onDeleteDg(row);
              },
            }}
            trigger={["click"]}
          >
            <Button size="small" disabled={disabled}>
              Actions
            </Button>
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
        rowKey={(row) => row._id ?? `${row.masterCode}-${row.productCode ?? row.productName}`}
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
