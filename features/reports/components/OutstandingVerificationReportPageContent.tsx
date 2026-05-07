"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Button,
  Card,
  Checkbox,
  Dropdown,
  Input,
  MenuProps,
  Modal,
  Space,
  Table,
  Select,
  Tag,
  message,
} from "antd";
import { DownOutlined } from "@ant-design/icons";
import { getOutstandingVerificationCounts } from "@/features/schedulers/services/schedulers.service";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";
import {
  closeOutstandings,
  downloadCustomerOutstandingExcel,
  downloadCustomerOutstandingPdf,
  fetchCustomerOutstandingJson,
  type OutstandingAccount,
  type CustomerOutstandingItem,
} from "@/features/reports/services/customerOutstanding.service";

const PROVINCES = ["BOTSWANA","COPPERBELT","DRC","EASTERN","KENYA","LUAPULA","LUSAKA","MALAWI","MOZAMBIQUE","NORTH WESTERN","NORTHERN","SOUTH AFRICA","SOUTHERN","TANZANIA","WESTERN","ZIMBABWE","ZAMBIA"] as const;
const STATUSES = ["PENDING", "VERIFIED", "CLOSED", "UN-VERIFIED"] as const;
const MONTHS = [{ label: "JANUARY", value: 1 },{ label: "FEBRUARY", value: 2 },{ label: "MARCH", value: 3 },{ label: "APRIL", value: 4 },{ label: "MAY", value: 5 },{ label: "JUNE", value: 6 },{ label: "JULY", value: 7 },{ label: "AUGUST", value: 8 },{ label: "SEPTEMBER", value: 9 },{ label: "OCTOBER", value: 10 },{ label: "NOVEMBER", value: 11 },{ label: "DECEMBER", value: 12 }] as const;

function toDateText(v: number | string | undefined) {
  if (!v) return "NA";
  const d = typeof v === "number" ? dayjs(v) : dayjs(v);
  return d.isValid() ? d.format("DD-MM-YYYY") : String(v);
}
function downloadBlob(data: ArrayBuffer, fileName: string, mime: string) {
  const blob = new Blob([data], { type: mime });
  const fileURL = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = fileURL;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(fileURL);
}
type SelectedUser = { name: string; parentId: string; id: string };

export function OutstandingVerificationReportPageContent() {
  const [loading, setLoading] = useState(false);
  const [outstandingData, setOutstandingData] = useState<CustomerOutstandingItem[]>([]);
  const [totalSize, setTotalSize] = useState(0);
  const [selectedProvince, setSelectedProvince] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedType] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [rows, setRows] = useState<number>(10);
  const [searchKey, setSearchKey] = useState<string>("");
  const [isLiveDrive, setIsLiveDrive] = useState<boolean>(false);
  const [onlyLegalAction] = useState<boolean>(false);
  const [page, setPage] = useState(1);
  const [verifiedItemExist, setVerifiedItemExist] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<SelectedUser[]>([]);
  const [counts, setCounts] = useState<{ pendingCount: number; verifiedCount: number; closedCount: number; legalCount: number } | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailsRows, setDetailsRows] = useState<OutstandingAccount[]>([]);
  const [confirmCloseModalOpen, setConfirmCloseModalOpen] = useState(false);

  const years = useMemo(() => {
    const startYear = 2023;
    const currentYear = new Date().getFullYear();
    const list: number[] = [];
    for (let index = 0; index <= currentYear - startYear; index++) list.push(startYear + index);
    return list;
  }, []);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await getOutstandingVerificationCounts();
        if (res?.status === 200 && res.body) setCounts(res.body);
      } catch {}
    };
    run();
  }, []);

  const buildQuery = useCallback((opts: { responseType: "JSON" | "PDF" | "EXCEL"; skip: string; limit: string; parentId?: string; _id?: string }) => {
    const query: Record<string, unknown> = { skip: opts.skip, limit: opts.limit, month: `${selectedMonth}-${selectedYear}`, province: selectedProvince, parentId: opts.parentId ?? "", status: selectedStatus, responseType: opts.responseType, searchKey: searchKey || undefined, type: selectedType, _id: opts._id, isLiveDrive: isLiveDrive || undefined, onlyLegalAction: onlyLegalAction || undefined };
    const filtered: Record<string, unknown> = {};
    for (const key of Object.keys(query)) {
      const v = query[key];
      if (v && v !== "All") filtered[key] = v;
    }
    return filtered;
  }, [selectedMonth, selectedYear, selectedProvince, selectedStatus, searchKey, selectedType, isLiveDrive, onlyLegalAction]);

  const refreshJson = useCallback(async (nextPage = page, nextRows = rows) => {
    setLoading(true);
    try {
      const skip = nextPage === 1 ? "0" : String((nextPage - 1) * nextRows);
      const limit = String(nextRows);
      const query = buildQuery({ responseType: "JSON", skip, limit });
      const res = await fetchCustomerOutstandingJson(query);
      const mapped = res.rows.map((item) => {
        const amount = item.paymentDetails?.reduce((sum, p) => sum + Number(p.amount ?? 0), 0) ?? 0;
        return { ...item, amount: Number.isFinite(amount) ? amount : 0 };
      });
      const verifiedExists = mapped.some((x) => x.status === "VERIFIED" && x.isLiveDrive);
      setVerifiedItemExist(verifiedExists);
      const withChecks = mapped.map((item) => {
        const key = item.parentId || item.externalId;
        const isChecked = selectedUsers.some((u) => u.parentId === key);
        return { ...item, isChecked };
      });
      setOutstandingData(withChecks);
      setTotalSize(res.total);
    } catch {
      message.error("Failed to load outstanding data.");
      setOutstandingData([]);
      setTotalSize(0);
      setVerifiedItemExist(false);
    } finally {
      setLoading(false);
    }
  }, [page, rows, selectedUsers, buildQuery]);

  useEffect(() => {
    setPage(1);
  }, [selectedProvince, selectedStatus, selectedYear, selectedMonth, rows, isLiveDrive, searchKey]);

  useEffect(() => {
    refreshJson(1, rows);
  }, [page, rows, selectedProvince, selectedStatus, selectedYear, selectedMonth, isLiveDrive, searchKey, refreshJson]);

  const canExport = outstandingData.length > 0;

  const handleExportAllPdf = async () => {
    if (!canExport) return;
    setLoading(true);
    try {
      const query = buildQuery({ responseType: "PDF", skip: "0", limit: "10000" });
      const data = await downloadCustomerOutstandingPdf(query);
      const d = new Date();
      const fileName = `CUSTOMER_OUTSTANDING_REPORT-${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}.pdf`;
      downloadBlob(data, fileName, "application/pdf");
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setLoading(false);
    }
  };
  const handleExportAllExcel = async () => {
    if (!canExport) return;
    setLoading(true);
    try {
      const query = buildQuery({ responseType: "EXCEL", skip: "0", limit: "10000" });
      const data = await downloadCustomerOutstandingExcel(query);
      const fileName = `CUSTOMER_OUTSTANDING_REPORT-${Date.now()}.xlsx`;
      downloadBlob(data, fileName, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setLoading(false);
    }
  };
  const handleExportRowPdf = useCallback(async (row: CustomerOutstandingItem) => {
    try {
      setLoading(true);
      const exportId = row.realData?._id ?? row._id;
      if (!exportId) return;
      const query = buildQuery({ responseType: "PDF", skip: "0", limit: "10000", parentId: row.parentId, _id: exportId });
      const data = await downloadCustomerOutstandingPdf(query);
      const d = new Date();
      const fileName = `CUSTOMER_OUTSTANDING_REPORT-${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}.pdf`;
      downloadBlob(data, fileName, "application/pdf");
    } catch {
      message.error("Failed to export row PDF.");
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  const toggleSelection = (name: string, parentId: string, id: string, checked: boolean) => {
    setSelectedUsers((prev) => {
      const next = [...prev];
      if (checked) {
        if (!next.some((u) => u.parentId === parentId)) next.push({ name, parentId, id });
      } else {
        for (let i = 0; i < next.length; i++) {
          if (next[i].parentId === parentId) { next.splice(i, 1); break; }
        }
      }
      return next;
    });
    setOutstandingData((prev) => prev.map((item) => ((item.parentId === parentId || item.externalId === parentId) ? { ...item, isChecked: checked } : item)));
  };

  const allVerifiedChecked = useMemo(() => {
    if (!verifiedItemExist) return false;
    const verifiedRows = outstandingData.filter((x) => x.status === "VERIFIED");
    if (!verifiedRows.length) return false;
    return verifiedRows.every((x) => x.isChecked);
  }, [outstandingData, verifiedItemExist]);

  const markAllVerifiedClose = useCallback((checked: boolean) => {
    if (!verifiedItemExist) return;
    setSelectedUsers((prev) => {
      const next = [...prev];
      if (checked) {
        for (const item of outstandingData) {
          if (item.status !== "VERIFIED") continue;
          const key = item.parentId || item.externalId || "";
          if (!key) continue;
          if (!next.some((u) => u.parentId === key)) next.push({ name: item.accounts?.[0]?.name ?? "", parentId: key, id: String(item._id ?? "") });
        }
      } else {
        const verifiedKeys = new Set(outstandingData.filter((x) => x.status === "VERIFIED").map((x) => x.parentId || x.externalId || ""));
        return next.filter((u) => !verifiedKeys.has(u.parentId));
      }
      return next;
    });
    setOutstandingData((prev) => prev.map((item) => (item.status === "VERIFIED" ? { ...item, isChecked: checked } : item)));
  }, [verifiedItemExist, outstandingData]);

  const handleCloseOutstandings = async () => {
    const ids = selectedUsers.map((u) => u.id);
    const parentIds = selectedUsers.map((u) => u.parentId);
    try {
      setLoading(true);
      await closeOutstandings(ids, parentIds);
      setConfirmCloseModalOpen(false);
      setSelectedUsers([]);
      setOutstandingData([]);
      setPage(1);
      await refreshJson(1, rows);
      const res = await getOutstandingVerificationCounts();
      if (res?.status === 200 && res.body) setCounts(res.body);
    } catch {
      message.error("Failed to close outstandings.");
    } finally {
      setLoading(false);
    }
  };

  const columns = useMemo(() => {
    return [
      { title: "Date", dataIndex: "createdAt", key: "createdAt", render: (_: unknown, r: CustomerOutstandingItem) => toDateText(r.createdAt) },
      { title: "Customer Name", dataIndex: "accounts", key: "accounts", render: (_: unknown, r: CustomerOutstandingItem) => r.accounts?.[0]?.name ?? "NA" },
      { title: "Head Code", dataIndex: "parentId", key: "parentId", render: (_: unknown, r: CustomerOutstandingItem) => r.parentId ?? "NA" },
      { title: "Province", dataIndex: "province", key: "province", render: (_: unknown, r: CustomerOutstandingItem) => r.province ?? "NA" },
      { title: "Type", dataIndex: "type", key: "type", render: (_: unknown, r: CustomerOutstandingItem) => r.type ?? "NA" },
      { title: "Outstanding", dataIndex: "grandTotal", key: "grandTotal", align: "right" as const, render: (_: unknown, r: CustomerOutstandingItem) => formatNumberUS2(r.grandTotal ?? r.amount ?? 0) },
      { title: "Verification Date", dataIndex: "verifiedBy", key: "verifiedByDate", render: (_: unknown, r: CustomerOutstandingItem) => toDateText(r.verifiedBy?.date) },
      { title: "Verified By", dataIndex: "verifiedBy", key: "verifiedByName", render: (_: unknown, r: CustomerOutstandingItem) => r.verifiedBy?.name ?? "NA" },
      { title: "Status", dataIndex: "status", key: "status", render: (_: unknown, r: CustomerOutstandingItem) => <Tag color={r.status === "PENDING" ? "blue" : r.status === "VERIFIED" ? "green" : "red"}>{r.status ?? ""}</Tag> },
      {
        title: "Action",
        key: "action",
        render: (_: unknown, r: CustomerOutstandingItem) => {
          const menu: MenuProps["items"] = [
            { key: "details", label: "User Details", onClick: () => { setDetailsRows(r.accounts ?? []); setDetailsModalOpen(true); } },
            { key: "exportPdf", label: "Export PDF", onClick: () => handleExportRowPdf(r) },
          ];
          return (
            <Dropdown menu={{ items: menu }} trigger={["click"]}>
              <Button size="small" icon={<DownOutlined />}>Actions</Button>
            </Dropdown>
          );
        },
      },
      ...(verifiedItemExist ? [{
        title: <Checkbox id="allRowCheckbox" checked={allVerifiedChecked} onChange={(e) => markAllVerifiedClose(e.target.checked)} />,
        key: "close",
        render: (_: unknown, r: CustomerOutstandingItem) => (
          <Checkbox
            checked={Boolean(r.isChecked)}
            disabled={r.status !== "VERIFIED"}
            onChange={(e) => toggleSelection(r.accounts?.[0]?.name ?? "", r.parentId || r.externalId || "", String(r._id ?? ""), e.target.checked)}
          />
        ),
      }] : []),
    ];
  }, [allVerifiedChecked, verifiedItemExist, handleExportRowPdf, markAllVerifiedClose]);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-semibold text-[var(--text-primary)]">Customer Outstanding</h1></div>
        <Space>
          <Button disabled={!canExport || loading} onClick={handleExportAllPdf} loading={loading}>Export All PDF</Button>
          <Button disabled={!canExport || loading} onClick={handleExportAllExcel} loading={loading}>Export All Excel</Button>
        </Space>
      </div>

      {counts && (
        <div className="grid grid-cols-3 gap-3">
          <Card size="small" className="border-[var(--border)] bg-[var(--surface)]"><div className="text-sm text-[var(--text-secondary)]">Pending</div><div className="mt-1 text-lg font-semibold">{formatNumberUS2(counts.pendingCount)}</div></Card>
          <Card size="small" className="border-[var(--border)] bg-[var(--surface)]"><div className="text-sm text-[var(--text-secondary)]">Verified</div><div className="mt-1 text-lg font-semibold">{formatNumberUS2(counts.verifiedCount)}</div></Card>
          <Card size="small" className="border-[var(--border)] bg-[var(--surface)]"><div className="text-sm text-[var(--text-secondary)]">Closed</div><div className="mt-1 text-lg font-semibold">{formatNumberUS2(counts.closedCount)}</div></Card>
        </div>
      )}

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 16 } }}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4"><Input.Search placeholder="Search by name" allowClear value={searchKey} onChange={(e) => setSearchKey(e.target.value)} onSearch={(v) => { setPage(1); setSearchKey(v); }} /></div>
          <div className="md:col-span-3"><Select className="w-full" value={selectedProvince} onChange={(v) => { setPage(1); setSelectedProvince(v); }} options={[{ value: "All", label: "All Province" }, ...PROVINCES.map((p) => ({ value: p, label: p }))]} /></div>
          <div className="md:col-span-2"><Select className="w-full" value={selectedStatus} onChange={(v) => { setPage(1); setSelectedStatus(v); }} options={[{ value: "All", label: "All Status" }, ...STATUSES.map((s) => ({ value: s, label: s }))]} /></div>
          <div className="md:col-span-3"><Select className="w-full" value={selectedYear} onChange={(v) => { setPage(1); setSelectedYear(v); }} options={years.map((y) => ({ value: y, label: String(y) }))} /></div>
          <div className="md:col-span-3"><Select className="w-full" value={selectedMonth} onChange={(v) => { setPage(1); setSelectedMonth(v); }} options={MONTHS.map((m) => ({ value: m.value, label: m.label }))} /></div>
          <div className="md:col-span-3"><Select className="w-full" value={rows} onChange={(v) => { setPage(1); setRows(v); }} options={[{ value: 10, label: "10 rows" },{ value: 20, label: "20 rows" },{ value: 50, label: "50 rows" },{ value: 100, label: "100 rows" }]} /></div>
          <div className="md:col-span-3 flex items-center"><Checkbox checked={isLiveDrive} onChange={(e) => setIsLiveDrive(e.target.checked)}>Live Drive Only</Checkbox></div>
        </div>
      </Card>

      <Card className="border-[var(--border)] bg-[var(--surface)]" styles={{ body: { padding: 0 } }}>
        <Table
          rowKey={(r) => String(r._id ?? r.parentId ?? Math.random())}
          loading={loading}
          columns={columns}
          dataSource={outstandingData}
          pagination={{ current: page, pageSize: rows, total: totalSize, onChange: (p, ps) => { setPage(p); if (ps !== rows) setRows(ps); } }}
          locale={{ emptyText: "No Record Found!" }}
        />
      </Card>

      {selectedUsers.length > 0 && (
        <div className="flex justify-center">
          <Button type="primary" onClick={() => setConfirmCloseModalOpen(true)}>Close Outstandings ({selectedUsers.length})</Button>
        </div>
      )}

      <Modal title="Confirm Close" open={confirmCloseModalOpen} onCancel={() => setConfirmCloseModalOpen(false)} onOk={handleCloseOutstandings} okText="Submit" cancelText="Cancel" width={700} destroyOnHidden>
        <div className="space-y-2">
          <div className="text-sm text-[var(--text-secondary)]">Are you sure you want to close the outstanding for the selected users?</div>
          <div className="max-h-64 overflow-auto rounded border border-[var(--border)] p-3">
            {selectedUsers.map((u, idx) => (<div key={`${u.parentId}-${idx}`} className="text-sm">{idx + 1}. {u.name} (Parent ID: {u.parentId})</div>))}
          </div>
        </div>
      </Modal>

      <Modal title="User Details" open={detailsModalOpen} footer={null} onCancel={() => setDetailsModalOpen(false)} width={700} destroyOnHidden>
        <Table
          rowKey={(r) => String(r.externalId ?? r.name ?? Math.random())}
          columns={[
            { title: "User Name", dataIndex: "name", key: "name" },
            { title: "Customer Code", dataIndex: "externalId", key: "externalId" },
            { title: "Amount (zmw)", dataIndex: "outstanding", key: "outstanding", render: (v) => formatNumberUS2(v) },
          ]}
          dataSource={detailsRows}
          pagination={false}
          size="small"
        />
      </Modal>
    </div>
  );
}
