"use client";

import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Input, Modal, Space, Typography, InputNumber } from "antd";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { useAuth } from "@/core/hooks/useAuth";
import { fetchCollection, updateCollection } from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";
import type { MilkCollectionMatrixCell } from "@/features/milkcollector/types/milkcollector.types";

type TableCell = MilkCollectionMatrixCell & {
  calvedDay?: string;
  dim?: number | string;
};

type TableRow = {
  date: string;
  values: Record<string, TableCell>;
};

type EditState = {
  id: string;
  value: number;
  title: string;
} | null;

function formatDateHeader(date: string) {
  return dayjs(date).format("DD MMM YY");
}

function formatCalvedDay(calvedDay?: string) {
  if (!calvedDay || calvedDay === "-") return "-";
  const d = dayjs(calvedDay);
  return d.isValid() ? d.format("DD MMM YY") : "-";
}

function formatNumber(value: unknown): string {
  if (value === null || value === undefined || value === "-") return "0.00";
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "0.00";
  return num.toFixed(2);
}

function isWithinEditableRange(date: string): boolean {
  const targetDate = dayjs(date, "YYYY-MM-DD", true);
  if (!targetDate.isValid()) return false;
  const today = dayjs().startOf("day");
  const minDate = today.subtract(3, "day");
  const maxDate = today.add(3, "day");
  return (targetDate.isAfter(minDate, "day") || targetDate.isSame(minDate, "day")) &&
    (targetDate.isBefore(maxDate, "day") || targetDate.isSame(maxDate, "day"));
}

function isEditableCell(
  date: string,
  cowId: string,
  session: "AM" | "PM",
  cell?: TableCell,
): boolean {
  if (!isWithinEditableRange(date)) return false;
  if (!cell) return false;
  if (cowId === "Grand Total") return false;
  const id = session === "AM" ? cell.AM_id : cell.PM_id;
  return !!id;
}

export default function MilkcollectorCollectionViewPage() {
  const { user } = useAuth();
  const [tableRows, setTableRows] = useState<TableRow[]>([]);
  const [cowColumns, setCowColumns] = useState<string[]>([]);
  const [calvedDownByCow, setCalvedDownByCow] = useState<
    Record<string, { calvedDay?: string; dim?: number | string }>
  >({});
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState(dayjs().subtract(7, "day"));
  const [to, setTo] = useState(dayjs());
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<EditState>(null);

  const load = async () => {
    if (!user?.externalId) return;
    setLoading(true);
    try {
      const res = await fetchCollection({
        fromDate: from.startOf("day").toISOString(),
        toDate: to.endOf("day").toISOString(),
        externalId: user.externalId,
        searchKey: search || undefined,
      });
      const matrix = res.body?.data ?? {};
      const dateRange = Array.isArray(res.body?.dateRange) ? res.body?.dateRange : [];
      const calvedMap = res.body?.calvedDownByCow ?? {};
      setCalvedDownByCow(calvedMap);

      const allCowIds = Object.keys(matrix);
      const cowIdsWithoutGrandTotal = allCowIds.filter((id) => id !== "Grand Total");
      const hasGrandTotal = allCowIds.includes("Grand Total");
      const orderedCowIds = hasGrandTotal
        ? [...cowIdsWithoutGrandTotal, "Grand Total"]
        : [...cowIdsWithoutGrandTotal];
      setCowColumns(orderedCowIds);

      const rows: TableRow[] = dateRange.map((date) => {
        const values: Record<string, TableCell> = {};
        orderedCowIds.forEach((cowId) => {
          const dateData = matrix?.[cowId]?.[date] ?? {};
          const meta = cowId === "Grand Total" ? undefined : calvedMap?.[cowId];
          values[cowId] = {
            calvedDay: meta?.calvedDay ?? "-",
            dim: meta?.dim ?? "-",
            AM: dateData.AM ?? 0,
            PM: dateData.PM ?? 0,
            Total: dateData.Total ?? 0,
            AM_id: dateData.AM_id ?? null,
            PM_id: dateData.PM_id ?? null,
          };
        });
        return { date, values };
      });
      setTableRows(rows);
    } catch (err) {
      console.error("load collection failed", err);
      setTableRows([]);
      setCowColumns([]);
      setCalvedDownByCow({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.externalId, from.valueOf(), to.valueOf()]);

  const onSaveEdit = async () => {
    if (!edit?.id) return;
    await updateCollection({ _id: edit.id, milkLiter: edit.value });
    toastService.success("Collection updated.");
    setEdit(null);
    await load();
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <Card>
          <Typography.Title level={4}>Cow Milk Collection</Typography.Title>
          <Space wrap className="mb-3">
            <Input.Search
              placeholder="Search cow"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={() => void load()}
              allowClear
            />
            <DatePicker value={from} onChange={(d) => d && setFrom(d)} />
            <DatePicker value={to} onChange={(d) => d && setTo(d)} />
            <Button onClick={() => void load()}>Refresh</Button>
          </Space>
          {loading ? (
            <div className="py-6 text-sm">Loading...</div>
          ) : tableRows.length ? (
            <div className="overflow-x-auto rounded border border-neutral-200 dark:border-neutral-800">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 border bg-neutral-100 px-3 py-2 text-left dark:bg-neutral-900">
                      Date
                    </th>
                    {cowColumns.map((cowId) => (
                      <th
                        key={`head-${cowId}`}
                        className="border bg-neutral-100 px-3 py-2 text-center dark:bg-neutral-900"
                        colSpan={3}
                      >
                        {cowId}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    <th className="sticky left-0 z-10 border bg-neutral-50 px-3 py-2 dark:bg-neutral-950" />
                    {cowColumns.map((cowId) => (
                      <th
                        key={`meta-${cowId}`}
                        className="border bg-neutral-50 px-3 py-2 text-center text-xs dark:bg-neutral-950"
                        colSpan={3}
                      >
                        {cowId !== "Grand Total"
                          ? `Calved ${formatCalvedDay(calvedDownByCow[cowId]?.calvedDay)}, DIM ${calvedDownByCow[cowId]?.dim ?? "-"}`
                          : "Calved -, DIM -"}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    <th className="sticky left-0 z-10 border bg-neutral-100 px-3 py-2 dark:bg-neutral-900" />
                    {cowColumns.map((cowId) => (
                      <>
                        <th key={`pm-${cowId}`} className="border px-2 py-2 text-center">PM</th>
                        <th key={`am-${cowId}`} className="border px-2 py-2 text-center">AM</th>
                        <th key={`ttl-${cowId}`} className="border px-2 py-2 text-center">Total</th>
                      </>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr key={row.date}>
                      <td className="sticky left-0 z-10 border bg-white px-3 py-2 dark:bg-neutral-900">
                        {formatDateHeader(row.date)}
                      </td>
                      {cowColumns.map((cowId) => {
                        const cell = row.values[cowId];
                        const pmEditable = isEditableCell(row.date, cowId, "PM", cell);
                        const amEditable = isEditableCell(row.date, cowId, "AM", cell);
                        return (
                          <>
                            <td
                              key={`pm-cell-${row.date}-${cowId}`}
                              className={`border px-2 py-2 text-center ${pmEditable ? "cursor-pointer bg-amber-50 dark:bg-amber-950/20" : ""}`}
                              onClick={() => {
                                if (!pmEditable || !cell?.PM_id) return;
                                setEdit({
                                  id: cell.PM_id,
                                  value: Number(cell.PM ?? 0),
                                  title: `Edit ${cowId} (PM) - ${formatDateHeader(row.date)}`,
                                });
                              }}
                            >
                              {formatNumber(cell?.PM)} {pmEditable ? "✎" : ""}
                            </td>
                            <td
                              key={`am-cell-${row.date}-${cowId}`}
                              className={`border px-2 py-2 text-center ${amEditable ? "cursor-pointer bg-amber-50 dark:bg-amber-950/20" : ""}`}
                              onClick={() => {
                                if (!amEditable || !cell?.AM_id) return;
                                setEdit({
                                  id: cell.AM_id,
                                  value: Number(cell.AM ?? 0),
                                  title: `Edit ${cowId} (AM) - ${formatDateHeader(row.date)}`,
                                });
                              }}
                            >
                              {formatNumber(cell?.AM)} {amEditable ? "✎" : ""}
                            </td>
                            <td key={`ttl-cell-${row.date}-${cowId}`} className="border px-2 py-2 text-center">
                              {formatNumber(cell?.Total)}
                            </td>
                          </>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-6 text-sm">No record found!</div>
          )}
        </Card>

        <Modal open={!!edit} onCancel={() => setEdit(null)} onOk={() => void onSaveEdit()} title={edit?.title ?? "Edit Milk"}>
          <InputNumber
            min={0}
            className="w-full"
            value={edit?.value ?? 0}
            onChange={(v) => setEdit((prev) => (prev ? { ...prev, value: Number(v ?? 0) } : prev))}
          />
        </Modal>
      </OrdersLayout>
    </RouteGuard>
  );
}
