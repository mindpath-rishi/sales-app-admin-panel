"use client";

import { Button, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { FeedItem } from "@/features/feeds/types/feeds.types";
import { toFeedRow, type FeedRowView } from "@/features/feeds/utils/feedDisplay";

type FeedsTableProps = {
  dataSource: FeedItem[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number) => void;
  };
  onView: (row: FeedItem) => void;
};

export function FeedsTable({ dataSource, loading, pagination, onView }: FeedsTableProps) {
  const rows: FeedRowView[] = dataSource.map((item) => toFeedRow(item));

  const columns: ColumnsType<FeedRowView> = [
    { title: "Date", dataIndex: "displayDate", key: "date", width: 180 },
    { title: "Name", dataIndex: "userName", key: "userName" },
    { title: "Title", dataIndex: "sortTitle", key: "sortTitle" },
    { title: "Description", dataIndex: "sortDes", key: "sortDes", ellipsis: true },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_: unknown, row) => (
        <Button size="small" onClick={() => onView(row)}>
          VIEW
        </Button>
      ),
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
      <Table<FeedRowView>
        size="small"
        rowKey={(r) => String(r._id ?? `${r.date}-${r.userName}-${r.feedsType}`)}
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
          showTotal: (t) => `Total ${t} feeds`,
          onChange: (p) => pagination.onChange(p),
        }}
        locale={{
          emptyText: loading ? "Feeds Loading..." : "No Record Found",
        }}
      />
    </div>
  );
}
