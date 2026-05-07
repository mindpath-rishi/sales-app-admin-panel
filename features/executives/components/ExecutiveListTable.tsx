"use client";

import { Table, Button, Dropdown } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined } from "@ant-design/icons";
import type { ExecutiveListItem } from "@/features/executives/services/executive.service";

type ExecutiveListTableProps = {
  dataSource: ExecutiveListItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onViewDashboard?: (executive: ExecutiveListItem) => void;
  onEditExecutive?: (executive: ExecutiveListItem) => void;
  onResetPassword?: (executive: ExecutiveListItem) => void;
  onDeleteExecutive?: (executive: ExecutiveListItem) => void;
  onViewRoutes?: (executive: ExecutiveListItem) => void;
  onViewAttendance?: (executive: ExecutiveListItem) => void;
  onToggleActiveStatus?: (executive: ExecutiveListItem) => void;
  showActions?: boolean;
};

function userDisplayId(row: ExecutiveListItem): string {
  return (row.externalId ?? row.userLoginId ?? row._id ?? "—") as string;
}

function userLoginId(row: ExecutiveListItem): string {
  return (row.userLoginId ?? row.externalId ?? "—") as string;
}

export function ExecutiveListTable({
  dataSource,
  loading,
  pagination,
  onViewDashboard,
  onEditExecutive,
  onResetPassword,
  onDeleteExecutive,
  onViewRoutes,
  onViewAttendance,
  onToggleActiveStatus,
  showActions = false,
}: ExecutiveListTableProps) {
  const columns: ColumnsType<ExecutiveListItem> = [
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
      title: "User Type",
      dataIndex: "userType",
      key: "userType",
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
        <Button
          type="default"
          size="small"
          onClick={() => onViewDashboard?.(row)}
        >
          VIEW
        </Button>
      ),
    },
    {
      title: "Routes",
      key: "routes",
      render: (_, row) => (
        <Button type="default" size="small" onClick={() => onViewRoutes?.(row)}>
          VIEW
        </Button>
      ),
    },
    {
      title: "Attendance",
      key: "attendance",
      render: (_, row) => (
        <Button
          type="default"
          size="small"
          onClick={() => onViewAttendance?.(row)}
        >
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
                if (key === "edit") onEditExecutive?.(row);
                else if (key === "reset") onResetPassword?.(row);
                else if (key === "delete") onDeleteExecutive?.(row);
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

    columns.push({
      title: "Status",
      key: "status",
      width: 140,
      render: (_, row) => {
        const isActive = row.isActive !== false;
        return (
          <Button
            type="default"
            block
            className={
              isActive
                ? ""
                : "border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100 dark:border-rose-800 dark:text-rose-200 dark:bg-rose-950/50"
            }
            onClick={() => onToggleActiveStatus?.(row)}
          >
            {isActive ? "ACTIVE" : "IN-ACTIVE"}
          </Button>
        );
      },
    });
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<ExecutiveListItem>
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
          showTotal: (t) => `Total ${t} executives`,
          onChange: pagination.onChange,
        }}
        locale={{ emptyText: "No executives found." }}
      />
    </div>
  );
}
