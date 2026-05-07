"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Select, Space, message } from "antd";
import { useAuth } from "@/core/hooks/useAuth";
import { getSalesmen } from "@/features/orders/services/order.service";
import { getAssociatedSalesmen } from "@/features/shared/services/user.service";
import {
  exportSmAttendanceToExcel,
  fetchSmAttendance,
  type SmAttendanceSalesman,
} from "@/features/reports/services/smAttendance.service";

const YEARS = [
  "2021",
  "2022",
  "2023",
  "2024",
  "2025",
  "2026",
  "2027",
  "2028",
  "2029",
  "2030",
] as const;

const MONTHS = [
  { id: "01", name: "January" },
  { id: "02", name: "February" },
  { id: "03", name: "March" },
  { id: "04", name: "April" },
  { id: "05", name: "May" },
  { id: "06", name: "June" },
  { id: "07", name: "July" },
  { id: "08", name: "August" },
  { id: "09", name: "September" },
  { id: "10", name: "October" },
  { id: "11", name: "November" },
  { id: "12", name: "December" },
] as const;

export function SmAttendanceReportPageContent() {
  const { user } = useAuth();
  const isAdminHo = user?.userType === "ADMINHO";

  const [salesmen, setSalesmen] = useState<SmAttendanceSalesman[]>([]);
  const [salesmenLoading, setSalesmenLoading] = useState(true);

  const [year, setYear] = useState<string>("");
  const [month, setMonth] = useState<string>("");
  const [smCodes, setSmCodes] = useState<string[]>([]);

  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isAdminHo && !user?.externalId) {
      setSalesmen([]);
      setSalesmenLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        setSalesmenLoading(true);
        let list: SmAttendanceSalesman[] = [];
        if (isAdminHo) {
          const res = await getSalesmen();
          list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
        } else if (user?.externalId) {
          const res = await getAssociatedSalesmen(user.externalId);
          list = (res?.body ?? []).filter((s) => s.userType !== "PRICEEXECUTIVE");
        }
        if (!mounted) return;
        setSalesmen(list);
      } catch {
        if (mounted) message.error("Failed to load salesman list.");
      } finally {
        if (mounted) setSalesmenLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isAdminHo, user?.externalId]);

  const salesmanOptions = useMemo(
    () => salesmen.map((s) => ({ value: s.externalId, label: s.name })),
    [salesmen],
  );

  const canGenerate = !!year && !!month && smCodes.length > 0;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    try {
      setDownloading(true);
      const monthParam = `${year}-${month}`;
      const records = await fetchSmAttendance(smCodes, monthParam);
      if (!records.length) {
        message.error("No attendance data found on server!");
        return;
      }
      exportSmAttendanceToExcel(records);
    } catch {
      message.error("No attendance data found on server!");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Salesman Attendance Reports
          </h1>
        </div>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 16 } }}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-4 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Year
            </div>
            <Select
              className="w-full"
              placeholder="Choose a year"
              value={year || undefined}
              onChange={(v) => setYear(v)}
              options={YEARS.map((y) => ({ value: y, label: y }))}
            />
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Month
            </div>
            <Select
              className="w-full"
              placeholder="Choose a month"
              value={month || undefined}
              onChange={(v) => setMonth(v)}
              options={MONTHS.map((m) => ({ value: m.id, label: m.name }))}
            />
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Salesman
              </div>
              <div className="space-x-2 text-[10px]">
                <button
                  type="button"
                  className="text-[var(--brand)] hover:underline disabled:text-[var(--text-muted)]"
                  disabled={salesmenLoading || salesmen.length === 0}
                  onClick={() => {
                    if (salesmenLoading || !salesmen.length) return;
                    setSmCodes(salesmen.map((s) => s.externalId));
                  }}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="text-[var(--text-muted)] hover:underline disabled:text-[var(--text-muted)]"
                  disabled={salesmenLoading || smCodes.length === 0}
                  onClick={() => setSmCodes([])}
                >
                  Clear
                </button>
              </div>
            </div>
            <Select
              mode="multiple"
              className="w-full"
              placeholder="Choose Salesman"
              value={smCodes}
              onChange={(vals) => setSmCodes(vals)}
              options={salesmanOptions}
              loading={salesmenLoading}
              optionFilterProp="label"
              showSearch
            />
          </div>

          <div className="md:col-span-12 mt-2 flex items-center justify-between">
            <div className="text-xs text-[var(--text-secondary)]">
              Select year, month, and at least one salesman to generate the attendance sheet.
            </div>
            <Space>
              <Button
                type="primary"
                className="min-w-[220px]"
                onClick={handleGenerate}
                disabled={!canGenerate || downloading}
                loading={downloading}
              >
                Generate &amp; Download Sheet
              </Button>
            </Space>
          </div>
        </div>
      </Card>
    </div>
  );
}
