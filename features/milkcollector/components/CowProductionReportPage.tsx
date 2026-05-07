"use client";

import { Button, Card, InputNumber, Space, Table, Typography } from "antd";
import { useState } from "react";
import { FileExcelOutlined } from "@ant-design/icons";
import { useAuth } from "@/core/hooks/useAuth";
import { exportCowProductionReport, getCowProductionReport } from "@/features/milkcollector/services/milkcollector.service";

type CowSummaryRow = {
  cowId: string;
  ftd?: number;
  perDayAvg?: number;
  variance?: number;
  variancePercent?: number;
  mtd?: number;
  net?: number;
};

export function CowProductionReportPage() {
  const { user } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(false);
  const [summaryRows, setSummaryRows] = useState<CowSummaryRow[]>([]);
  const [summary, setSummary] = useState<Record<string, unknown>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCowProductionReport({ month, year, externalId: user?.externalId });
      const body = (res?.body ?? {}) as Record<string, unknown>;
      setSummary((body.summary ?? {}) as Record<string, unknown>);
      const byCow = (body.byCow ?? {}) as Record<string, Omit<CowSummaryRow, "cowId">>;
      setSummaryRows(Object.entries(byCow).map(([cowId, row]) => ({ cowId, ...row })));
    } finally {
      setLoading(false);
    }
  };

  const onExport = async () => {
    const buffer = await exportCowProductionReport({ month, year, externalId: user?.externalId });
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cow_production_report.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <Typography.Title level={4}>Cow Production Report</Typography.Title>
      <Space className="mb-3" wrap>
        <InputNumber min={1} max={12} value={month} onChange={(v) => setMonth(Number(v ?? month))} addonBefore="Month" />
        <InputNumber min={2020} value={year} onChange={(v) => setYear(Number(v ?? year))} addonBefore="Year" />
        <Button type="primary" onClick={() => void load()} loading={loading}>
          Fetch
        </Button>
        <Button icon={<FileExcelOutlined />} onClick={() => void onExport()}>
          Export Excel
        </Button>
      </Space>
      <div className="mb-3 text-sm">
        <strong>Total Milk Volume:</strong> {String((summary.totalMilkVolume as Record<string, unknown> | undefined)?.mtd ?? 0)}
      </div>
      <Table<CowSummaryRow>
        rowKey="cowId"
        loading={loading}
        dataSource={summaryRows}
        columns={[
          { title: "Cow ID", dataIndex: "cowId" },
          { title: "FTD", dataIndex: "ftd" },
          { title: "Per Day Avg", dataIndex: "perDayAvg" },
          { title: "Variance", dataIndex: "variance" },
          { title: "Variance %", dataIndex: "variancePercent" },
          { title: "MTD", dataIndex: "mtd" },
          { title: "Net", dataIndex: "net" },
        ]}
      />
    </Card>
  );
}
