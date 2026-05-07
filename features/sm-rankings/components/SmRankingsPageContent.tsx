"use client";

import {
  CaretDownOutlined,
  CaretUpOutlined,
  DownloadOutlined,
  InboxOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Button, Input, Select, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useAuth } from "@/core/hooks/useAuth";
import { useSmRankingsPage } from "@/features/sm-rankings/hooks/useSmRankingsPage";
import type {
  PreparedSmRow,
  SmRankingSortColumn,
  SortDirection,
} from "@/features/sm-rankings/types/sm-rankings.types";
import { formatNumberUS2, formatPercentUS2 } from "@/shared/utils/numberFormat";

function SortTh({
  label,
  col,
  active,
  direction,
  align,
  onSort,
}: {
  label: string;
  col: SmRankingSortColumn;
  active: boolean;
  direction: SortDirection;
  align?: "left" | "right" | "center";
  onSort: (c: SmRankingSortColumn) => void;
}) {
  const justify =
    align === "right" ? "justify-end" : align === "left" ? "justify-start" : "justify-center";
  return (
    <button
      type="button"
      className={`flex w-full items-center gap-1 ${justify} bg-transparent px-0 py-0 font-semibold text-inherit hover:opacity-90`}
      onClick={() => onSort(col)}
    >
      <span>{label}</span>
      {active ? (
        direction === "asc" ? (
          <CaretUpOutlined className="text-xs" />
        ) : (
          <CaretDownOutlined className="text-xs" />
        )
      ) : (
        <span className="text-[10px] opacity-60">⇅</span>
      )}
    </button>
  );
}

function rankBadgeClass(rank: number): string {
  const base =
    "inline-flex min-w-[40px] items-center justify-center gap-1 rounded px-2 py-0.5 text-xs font-semibold";
  if (rank === 1) return `${base} bg-[#FFD700] text-black`;
  if (rank === 2) return `${base} bg-[#C0C0C0] text-black`;
  if (rank === 3) return `${base} bg-[#CD7F32] text-white`;
  return `${base} bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100`;
}

function rowClassName(record: PreparedSmRow): string {
  const parts: string[] = [];
  if (record.rank <= 3) parts.push("bg-[rgba(255,215,0,0.05)]");
  if (record.rank === 1)
    parts.push("bg-[rgba(255,215,0,0.1)] !border-l-[3px] !border-l-[#FFD700]");
  else if (record.rank === 2)
    parts.push("bg-[rgba(192,192,192,0.1)] !border-l-[3px] !border-l-[#C0C0C0]");
  else if (record.rank === 3)
    parts.push("bg-[rgba(205,127,50,0.1)] !border-l-[3px] !border-l-[#CD7F32]");
  return parts.join(" ");
}

function pctClass(n: number): string {
  if (n > 0) return "font-semibold text-emerald-600";
  if (n < 0) return "font-semibold text-red-600";
  return "";
}

export function SmRankingsPageContent() {
  const { user } = useAuth();
  const sm = useSmRankingsPage({
    externalId: user?.externalId,
    userType: user?.userType,
  });

  const { sortColumn, sortDirection, sortData } = sm;

  const columns: ColumnsType<PreparedSmRow> = [
    {
      key: "rank",
      align: "center",
      width: 100,
      title: (
        <SortTh
          label="Rank"
          col="rank"
          active={sortColumn === "rank"}
          direction={sortDirection}
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className={rankBadgeClass(row.rank)}>
          {row.rank <= 3 && <TrophyOutlined className="text-[11px]" />}
          {row.rank}
        </span>
      ),
    },
    {
      key: "name",
      title: (
        <SortTh
          label="Name"
          col="name"
          active={sortColumn === "name"}
          direction={sortDirection}
          align="left"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className="text-left font-medium">{row.name}</span>
      ),
    },
    {
      key: "ftdtotal",
      align: "right",
      title: (
        <SortTh
          label="FTD"
          col="ftdtotal"
          active={sortColumn === "ftdtotal"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.ftdtotal)}</span>
      ),
    },
    {
      key: "landingtotal",
      align: "right",
      title: (
        <SortTh
          label="Landing"
          col="landingtotal"
          active={sortColumn === "landingtotal"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.landingtotal)}</span>
      ),
    },
    {
      key: "targettotal",
      align: "right",
      title: (
        <SortTh
          label="Target"
          col="targettotal"
          active={sortColumn === "targettotal"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.targettotal)}</span>
      ),
    },
    {
      key: "balanceToDo",
      align: "right",
      title: "Balance",
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.balanceToDo)}</span>
      ),
    },
    {
      key: "achievetotal",
      align: "right",
      title: (
        <SortTh
          label="MTD"
          col="achievetotal"
          active={sortColumn === "achievetotal"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.achievetotal)}</span>
      ),
    },
    {
      key: "achievedPercentage",
      align: "right",
      title: (
        <SortTh
          label="Ach %"
          col="achievedPercentage"
          active={sortColumn === "achievedPercentage"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span
          className={`font-mono text-right ${pctClass(Number(row.achievedPercentage))}`}
        >
          {formatPercentUS2(row.achievedPercentage)}
        </span>
      ),
    },
    {
      key: "lmtdtotal",
      align: "right",
      title: "LMTD",
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.lmtdtotal)}</span>
      ),
    },
    {
      key: "lmtdGrowthPercentage",
      align: "right",
      title: (
        <SortTh
          label="LMTD %"
          col="lmtdGrowthPercentage"
          active={sortColumn === "lmtdGrowthPercentage"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span
          className={`font-mono text-right ${pctClass(Number(row.lmtdGrowthPercentage))}`}
        >
          {formatPercentUS2(row.lmtdGrowthPercentage)}
        </span>
      ),
    },
    {
      key: "lymtdtotal",
      align: "right",
      title: "LYMTD",
      render: (_: unknown, row) => (
        <span className="font-mono text-right">{formatNumberUS2(row.lymtdtotal)}</span>
      ),
    },
    {
      key: "lymtdGrowthPercentage",
      align: "right",
      title: (
        <SortTh
          label="LYMTD %"
          col="lymtdGrowthPercentage"
          active={sortColumn === "lymtdGrowthPercentage"}
          direction={sortDirection}
          align="right"
          onSort={sortData}
        />
      ),
      render: (_: unknown, row) => (
        <span
          className={`font-mono text-right ${pctClass(Number(row.lymtdGrowthPercentage))}`}
        >
          {formatPercentUS2(row.lymtdGrowthPercentage)}
        </span>
      ),
    },
  ];

  const empty =
    !sm.loading && sm.filteredSmData.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-16 text-neutral-500">
        <InboxOutlined className="mb-4 text-5xl text-neutral-300" />
        <p className="text-lg font-medium text-neutral-700 dark:text-neutral-200">
          No Record Found!
        </p>
        {sm.searchTerm.trim() ? (
          <p className="mt-2 text-sm text-neutral-500">Try adjusting your search criteria</p>
        ) : null}
      </div>
    ) : undefined;

  return (
    <div className="space-y-4">
      {sm.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
          {sm.error}
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          SM Rankings
        </h1>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Select
            className="min-w-[200px]"
            value={sm.selectedCategoryLabel}
            options={sm.categoryOptions.map((name) => ({ value: name, label: name }))}
            onChange={(v) => sm.setSelectedCategoryLabel(String(v))}
            showSearch
            optionFilterProp="label"
          />
          <Input
            className="min-w-[200px] max-w-md"
            placeholder="Search by name"
            value={sm.searchTerm}
            onChange={(e) => sm.setSearchTerm(e.target.value)}
            allowClear
          />
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            disabled={!sm.filteredSmData.length || sm.loading}
            onClick={() => sm.exportToCSV()}
          >
            Export to CSV
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        {sm.loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 py-16">
            <Spin size="large" />
            <p className="text-neutral-600 dark:text-neutral-300">Loading data...</p>
          </div>
        ) : (
          <Table<PreparedSmRow>
            size="small"
            rowKey={(r) => r.rowKey}
            columns={columns}
            dataSource={sm.filteredSmData}
            pagination={false}
            scroll={{ x: "max-content" }}
            rowClassName={(record) => rowClassName(record)}
            locale={{ emptyText: empty ?? "No Record Found!" }}
            className="[&_.ant-table-thead>tr>th]:!bg-[#6c757d] [&_.ant-table-thead>tr>th]:!text-white"
            summary={() =>
              sm.filteredSmData.length ? (
                <Table.Summary fixed>
                  <Table.Summary.Row className="bg-neutral-100 font-semibold dark:bg-neutral-800">
                    <Table.Summary.Cell index={0} align="center">
                      <strong>Grand Total</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1} />
                    <Table.Summary.Cell index={2} align="right">
                      <strong className="font-mono">{formatNumberUS2(sm.grandTotals.ftdtotal)}</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      <strong className="font-mono">
                        {formatNumberUS2(sm.grandTotals.landingtotal)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <strong className="font-mono">
                        {formatNumberUS2(sm.grandTotals.targettotal)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right">
                      <strong className="font-mono">
                        {formatNumberUS2(sm.grandTotals.balanceToDo)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6} align="right">
                      <strong className="font-mono">
                        {formatNumberUS2(sm.grandTotals.achievetotal)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={7} align="right">
                      <strong
                        className={`font-mono ${pctClass(sm.grandTotals.achievedPercentage)}`}
                      >
                        {formatPercentUS2(sm.grandTotals.achievedPercentage)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={8} align="right">
                      <strong className="font-mono">{formatNumberUS2(sm.grandTotals.lmtdtotal)}</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={9} align="right">
                      <strong
                        className={`font-mono ${pctClass(sm.grandTotals.lmtdGrowthPercentage)}`}
                      >
                        {formatPercentUS2(sm.grandTotals.lmtdGrowthPercentage)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={10} align="right">
                      <strong className="font-mono">
                        {formatNumberUS2(sm.grandTotals.lymtdtotal)}
                      </strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={11} align="right">
                      <strong
                        className={`font-mono ${pctClass(sm.grandTotals.lymtdGrowthPercentage)}`}
                      >
                        {formatPercentUS2(sm.grandTotals.lymtdGrowthPercentage)}
                      </strong>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
}
