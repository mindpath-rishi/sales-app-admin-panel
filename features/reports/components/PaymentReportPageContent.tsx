"use client";

import { useCallback, useEffect, useState } from "react";
import type { MenuProps } from "antd";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  Button,
  Card,
  Dropdown,
  Input,
  Modal,
  Pagination,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import { DownOutlined } from "@ant-design/icons";
import { getSalesmen, type SalesmanItem } from "@/features/orders/services/order.service";
import {
  fetchBankList,
  fetchPaymentReport,
  verifyPaymentRequest,
  type BankListItem,
  type PaymentDetailUser,
  type PaymentReportRow,
} from "@/features/reports/services/paymentReport.service";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SEARCH_DEBOUNCE_MS = 2000;

function buildPaymentPdfTableBody(rows: PaymentReportRow[]): TableCell[][] {
  const headingColor = "#8f1515";
  const textColorSecondary = "#202020";
  const body: TableCell[][] = [
    [
      { text: "Date", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "Customer Code", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "Customer Name", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "Amount", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "Payment Mode", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "From Bank", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "To Bank", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
      { text: "Comment", color: headingColor, bold: true, fontSize: 10, margin: [10, 6, 10, 6] },
    ],
  ];
  for (const row of rows) {
    const fromBankText = row.fromBank
      ? `${row.fromBank}, ${row.branch ?? ""}(${row.sortCode ?? ""})`
      : "NA";
    body.push([
      {
        text: String(row.lastUpdatedAt ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 0],
        lineHeight: 1,
      },
      {
        text: String(row.customerCode ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: String(row.customerName ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: String(row.amount ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: String(row.mode ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: fromBankText,
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: row.toBank ? String(row.toBank) : "NA",
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
      },
      {
        text: String(row.comment ?? ""),
        color: textColorSecondary,
        fontSize: 8,
        margin: [10, 6, 10, 6],
        lineHeight: 1,
        noWrap: false,
      },
    ]);
  }
  return body;
}

export function PaymentReportPageContent() {
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentReportRow[]>([]);
  const [totalSize, setTotalSize] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [salesmanList, setSalesmanList] = useState<SalesmanItem[]>([]);
  const [selectedSalesman, setSelectedSalesman] = useState<"all" | string>("all");
  const [smName, setSmName] = useState("All Salesman");
  const [statusFilter, setStatusFilter] = useState<"all" | "approved" | "pending">("all");
  const [toBankList, setToBankList] = useState<BankListItem[]>([]);
  const [selectedToBank, setSelectedToBank] = useState("");

  const [bankDetailOpen, setBankDetailOpen] = useState(false);
  const [bankDetail, setBankDetail] = useState({ fromBank: "", branch: "", transactionId: "" });

  const [userDetailOpen, setUserDetailOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<PaymentDetailUser[]>([]);

  const [commentOpen, setCommentOpen] = useState(false);
  const [viewComment, setViewComment] = useState("");

  const [addBankOpen, setAddBankOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [pendingVerifyPaymentId, setPendingVerifyPaymentId] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const loadBanks = useCallback(async () => {
    try {
      const { toBankList: list } = await fetchBankList();
      setToBankList(list);
      const first = list[0]?.code;
      if (first != null && first !== "") setSelectedToBank(String(first));
    } catch {
      message.error("Failed to load bank list.");
    }
  }, []);

  const loadSalesmen = useCallback(async () => {
    try {
      const res = await getSalesmen();
      if (res?.status === 200 && Array.isArray(res.body)) setSalesmanList(res.body);
    } catch {
      message.error("Failed to load salesmen.");
    }
  }, []);

  useEffect(() => {
    loadBanks();
    loadSalesmen();
  }, [loadBanks, loadSalesmen]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const skip = page === 1 ? "0" : String((page - 1) * pageSize);
      const limit = String(pageSize);
      const { rows, total } = await fetchPaymentReport({
        skip,
        limit,
        searchKey: debouncedSearch.trim() || undefined,
        externalId: selectedSalesman === "all" ? undefined : selectedSalesman,
        status: statusFilter === "all" ? undefined : statusFilter,
      });
      setPaymentData(rows);
      setTotalSize(total);
    } catch {
      setPaymentData([]);
      setTotalSize(0);
      message.error("Failed to load payment report.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, selectedSalesman, statusFilter]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const openBankDetail = (row: PaymentReportRow) => {
    setBankDetail({
      fromBank: String(row.fromBank ?? ""),
      branch: String(row.branch ?? ""),
      transactionId: String(row.transactionId ?? ""),
    });
    setBankDetailOpen(true);
  };

  const openUserDetail = (details: PaymentDetailUser[] | undefined) => {
    setUserDetails(Array.isArray(details) ? details : []);
    setUserDetailOpen(true);
  };

  const openComment = (comment: string | undefined) => {
    setViewComment(comment ?? "");
    setCommentOpen(true);
  };

  const openAddToBank = (paymentId: string) => {
    setPendingVerifyPaymentId(paymentId);
    const first = toBankList[0]?.code;
    if (first != null && selectedToBank === "") setSelectedToBank(String(first));
    setAddBankOpen(true);
  };

  const submitAddToBank = () => {
    setAddBankOpen(false);
    setVerifyOpen(true);
  };

  const openVerifyCash = (paymentId: string) => {
    setPendingVerifyPaymentId(paymentId);
    setVerifyOpen(true);
  };

  const confirmVerify = async () => {
    if (!pendingVerifyPaymentId || !selectedToBank) {
      message.warning("Select a bank and payment.");
      return;
    }
    try {
      const res = await verifyPaymentRequest({
        paymentId: pendingVerifyPaymentId,
        toBank: selectedToBank,
      });
      message.success(res?.message ?? "Payment verified.");
      setVerifyOpen(false);
      setPendingVerifyPaymentId(null);
      await refresh();
    } catch {
      message.error("Verification failed.");
    }
  };

  const exportPdf = async () => {
    if (!paymentData.length) return;
    try {
      setExportingPdf(true);
      let heightOfPdf = 0;
      const textColorPrimary = "#000000";
      const tableBody = buildPaymentPdfTableBody(paymentData);

      const pdfMakeModule = await import("pdfmake/build/pdfmake");
      const pdfFontsModule = await import("pdfmake/build/vfs_fonts");
      type PdfMakeStatic = {
        vfs?: unknown;
        createPdf: (doc: TDocumentDefinitions) => { download: (filename: string) => void };
      };
      type PdfFonts = { pdfMake?: { vfs?: unknown } };
      const pdfMake =
        (pdfMakeModule as unknown as { default?: PdfMakeStatic }).default ??
        (pdfMakeModule as unknown as PdfMakeStatic);
      const pdfFonts =
        (pdfFontsModule as unknown as { default?: PdfFonts }).default ??
        (pdfFontsModule as unknown as PdfFonts);
      if (pdfFonts?.pdfMake?.vfs) pdfMake.vfs = pdfFonts.pdfMake.vfs;

      const docDefinition: TDocumentDefinitions = {
        header: (currentPage, pageCount) => [
          {
            text: `Page ${currentPage} of ${pageCount}`,
            fontSize: 12,
            color: "grey",
            margin: 10,
            alignment: "right",
          },
        ],
        pageSize: "A4",
        content: [
          {
            text: "PAYMENT REPORT",
            fontSize: 18,
            bold: true,
            alignment: "center",
            color: "#225f93",
            decoration: "underline",
          },
          {
            canvas: [
              { type: "rect", x: 0.5, y: 15, w: 250, h: 90, r: 4, lineColor: "#D3D3D3", color: "#D3D3D3" },
              { type: "rect", x: 0.5, y: 13, w: 248, h: 87, r: 4, lineColor: "#D3D3D3", color: "white" },
            ],
            absolutePosition: { x: 20, y: 70 },
          },
          {
            text: "SM Name :",
            bold: true,
            color: textColorPrimary,
            absolutePosition: { x: 50, y: (heightOfPdf += 95) },
            fontSize: 12,
          },
          {
            text: smName.toUpperCase(),
            color: "grey",
            absolutePosition: { x: 115, y: heightOfPdf },
            fontSize: 12,
          },
          {
            absolutePosition: { x: 15, y: (heightOfPdf += 95) },
            table: {
              headerRows: 1,
              widths: ["*", "*", "*", "*", "*", "*", "*", "*"],
              body: tableBody,
            },
            layout: { hLineColor: "black", vLineColor: "black" },
          },
        ],
      };

      pdfMake.createPdf(docDefinition as TDocumentDefinitions).download("PAYMENT-REPORT.pdf");
    } catch {
      message.error("Failed to export PDF.");
    } finally {
      setExportingPdf(false);
    }
  };

  const buildActionMenu = (row: PaymentReportRow): MenuProps => ({
    items: [
      ...(row.mode === "BANK TRANSFER" && row.status === "pending"
        ? [
            {
              key: "verify-bank",
              label: "Verify Transaction",
              onClick: () => openAddToBank(String(row.paymentId ?? "")),
            },
          ]
        : []),
      ...(row.mode === "CASH DEPOSIT" && row.status === "pending"
        ? [
            {
              key: "verify-cash",
              label: "Verify Transaction",
              onClick: () => openVerifyCash(String(row.paymentId ?? "")),
            },
          ]
        : []),
      {
        key: "user",
        label: "User Details",
        onClick: () => openUserDetail(row.paymentDetails as PaymentDetailUser[] | undefined),
      },
      {
        key: "bank",
        label: "Bank Details",
        disabled: row.mode === "CASH DEPOSIT",
        onClick: () => {
          if (row.mode !== "CASH DEPOSIT") openBankDetail(row);
        },
      },
      {
        key: "comment",
        label: "View Comment",
        disabled: !row.comment || row.comment === "",
        onClick: () => openComment(row.comment as string | undefined),
      },
      {
        key: "image",
        label: "Image",
        disabled: !row.publicUrl,
        onClick: () => {
          const u = row.publicUrl;
          if (u) window.open(String(u), "_blank", "noopener,noreferrer");
        },
      },
    ],
  });

  const columns = [
    { title: "Company", dataIndex: "company", key: "company", render: (v: string) => v || "NA" },
    { title: "Date", dataIndex: "lastUpdatedAt", key: "lastUpdatedAt" },
    { title: "Payment ID", dataIndex: "paymentId", key: "paymentId" },
    { title: "Salesman", dataIndex: "salesmanName", key: "salesmanName" },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      render: (v: string) => v || "NA",
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (v: unknown) => (v != null && v !== "" ? String(v) : "NA"),
    },
    { title: "Payment Mode", dataIndex: "mode", key: "mode" },
    { title: "Payment Date", dataIndex: "paymentDate", key: "paymentDate" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (s: string) => <Tag color={s === "pending" ? "blue" : "green"}>{s}</Tag>,
    },
    {
      title: "Action",
      key: "action",
      fixed: "right" as const,
      width: 120,
      render: (_: unknown, record: PaymentReportRow) => (
        <Dropdown menu={buildActionMenu(record)} trigger={["click"]}>
          <Button type="primary" size="small" className="!bg-[var(--brand)]">
            Actions <DownOutlined />
          </Button>
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Payment Report</h1>
        <Button
          type="default"
          onClick={() => void exportPdf()}
          disabled={paymentData.length < 1}
          loading={exportingPdf}
        >
          Export PDF
        </Button>
      </div>

      <Card className="border-[var(--border)] bg-[var(--surface)]">
        <Space wrap className="mb-4 w-full" size="middle">
          <Input.Search
            allowClear
            placeholder="Search by customer name"
            className="max-w-xs"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Select
            className="min-w-[200px]"
            value={selectedSalesman}
            options={[
              { value: "all", label: "All Salesman" },
              ...salesmanList.map((sm) => ({
                value: sm.externalId,
                label: sm.name,
              })),
            ]}
            onChange={(v) => {
              setPage(1);
              setPageSize(10);
              if (v === "all") {
                setSelectedSalesman("all");
                setSmName("All Salesman");
              } else {
                setSelectedSalesman(v);
                const sm = salesmanList.find((s) => s.externalId === v);
                setSmName(sm?.name ?? v);
              }
            }}
          />
          <Select
            className="min-w-[140px]"
            value={statusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "approved", label: "Approved" },
              { value: "pending", label: "Pending" },
            ]}
            onChange={(v) => {
              setPage(1);
              setStatusFilter(v);
            }}
          />
          <Select
            className="min-w-[120px]"
            value={pageSize}
            options={PAGE_SIZE_OPTIONS.map((n) => ({ value: n, label: `${n} rows` }))}
            onChange={(v) => {
              setPage(1);
              setPageSize(v);
            }}
          />
        </Space>

        <Table<PaymentReportRow>
          rowKey={(r, i) => (r.paymentId != null ? String(r.paymentId) : `row-${i}`)}
          loading={loading}
          columns={columns}
          dataSource={paymentData}
          pagination={false}
          scroll={{ x: "max-content" }}
          locale={{
            emptyText: loading ? "Loading Payment..." : "No Record Found!",
          }}
        />

        {totalSize > 0 ? (
          <div className="mt-4 flex justify-center">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalSize}
              onChange={(p, ps) => {
                setPage(p);
                if (ps !== pageSize) setPageSize(ps ?? pageSize);
              }}
              showSizeChanger={false}
            />
          </div>
        ) : null}
      </Card>

      <Modal
        title="Bank Details"
        open={bankDetailOpen}
        onCancel={() => setBankDetailOpen(false)}
        footer={null}
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded border p-4 text-center">
            <p className="text-sm text-[var(--text-secondary)]">Bank</p>
            {bankDetail.fromBank ? (
              <p className="mt-2 font-medium">
                {bankDetail.fromBank}, {bankDetail.branch}
              </p>
            ) : null}
          </div>
          <div className="rounded border p-4 text-center">
            <p className="text-sm text-[var(--text-secondary)]">Transaction ID</p>
            {bankDetail.transactionId ? (
              <p className="mt-2 font-medium">{bankDetail.transactionId}</p>
            ) : null}
          </div>
        </div>
      </Modal>

      <Modal
        title="User Details"
        open={userDetailOpen}
        onCancel={() => setUserDetailOpen(false)}
        footer={null}
        width={640}
      >
        <Table<PaymentDetailUser>
          rowKey={(_, i) => String(i)}
          size="small"
          pagination={false}
          columns={[
            { title: "User Name", dataIndex: "name", key: "name" },
            { title: "Customer Code", dataIndex: "externalId", key: "externalId" },
            {
              title: "Amount",
              dataIndex: "amount",
              key: "amount",
              render: (v: unknown) => (v != null && v !== "" ? String(v) : "NA"),
            },
          ]}
          dataSource={userDetails}
        />
      </Modal>

      <Modal
        title="Comment"
        open={commentOpen}
        onCancel={() => setCommentOpen(false)}
        footer={null}
      >
        <p className="text-base">{viewComment}</p>
      </Modal>

      <Modal
        title="Add To Bank"
        open={addBankOpen}
        onCancel={() => setAddBankOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setAddBankOpen(false)}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={submitAddToBank}>
            Submit
          </Button>,
        ]}
      >
        <Select
          className="w-full"
          placeholder="Select To Bank"
          value={selectedToBank || undefined}
          options={toBankList.map((b) => ({
            value: String(b.code ?? ""),
            label: (b.name ?? b.bankName ?? b.code) as string,
          }))}
          onChange={(v) => setSelectedToBank(v)}
        />
      </Modal>

      <Modal
        title="Verify Transaction"
        open={verifyOpen}
        onCancel={() => {
          setVerifyOpen(false);
          setPendingVerifyPaymentId(null);
        }}
        footer={[
          <Button
            key="no"
            onClick={() => {
              setVerifyOpen(false);
              setPendingVerifyPaymentId(null);
            }}
          >
            No
          </Button>,
          <Button key="yes" type="primary" onClick={() => void confirmVerify()}>
            Yes
          </Button>,
        ]}
      >
        <p>Are you sure you want to verify the transaction?</p>
      </Modal>
    </div>
  );
}
