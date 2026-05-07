"use client";

import { Table, Button, Dropdown } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined } from "@ant-design/icons";
import type { CustomerListItem } from "@/features/customers/services/customer.service";

type CustomerListTableProps = {
  dataSource: CustomerListItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onViewDashboard?: (customer: CustomerListItem) => void;
  onEditCustomer?: (customer: CustomerListItem) => void;
  onResetPassword?: (customer: CustomerListItem) => void;
  onDeleteCustomer?: (customer: CustomerListItem) => void;
  showActions?: boolean;
};

function userDisplayId(row: CustomerListItem): string {
  return (row.externalId ?? row.userLoginId ?? row._id ?? "—") as string;
}

function userLoginId(row: CustomerListItem): string {
  return (row.userLoginId ?? row.externalId ?? "—") as string;
}

export function CustomerListTable({
  dataSource,
  loading,
  pagination,
  onViewDashboard,
  onEditCustomer,
  onResetPassword,
  onDeleteCustomer,
  showActions = false,
}: CustomerListTableProps) {
  const columns: ColumnsType<CustomerListItem> = [
    {
      title: "User ID",
      key: "userId",
      render: (_, row) => userDisplayId(row),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v: string) => v ?? "—",
    },
    {
      title: "Province",
      dataIndex: "province",
      key: "province",
      render: (v: string) => v ?? "—",
    },
    {
      title: "User Login Id",
      key: "userLoginId",
      render: (_, row) => userLoginId(row),
    },
    {
      title: "Dashboard",
      key: "dashboard",
      render: (_, row) => (
        <Button type="default" size="small" onClick={() => onViewDashboard?.(row)}>
          VIEW
        </Button>
      ),
    },
  ];

  if (showActions) {
    columns.push({
      title: "Action",
      key: "action",
      render: (_, row) => {
        const items = [
          { key: "edit", label: "Edit" },
          { key: "reset", label: "Reset Password" },
          { key: "delete", label: "Delete" },
        ];

        return (
          <Dropdown
            menu={{
              items,
              onClick: ({ key }) => {
                if (key === "edit") onEditCustomer?.(row);
                else if (key === "reset") onResetPassword?.(row);
                else if (key === "delete") onDeleteCustomer?.(row);
              },
            }}
            trigger={["click"]}
          >
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              aria-label="Action"
            />
          </Dropdown>
        );
      },
    });
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<CustomerListItem>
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
          showTotal: (t) => `Total ${t} customers`,
          onChange: pagination.onChange,
        }}
        locale={{ emptyText: "No customers found." }}
      />
    </div>
  );
}
