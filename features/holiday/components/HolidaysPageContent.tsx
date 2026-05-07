"use client";

import { useRef, useState } from "react";
import {
  Button,
  DatePicker,
  Dropdown,
  Form,
  Input,
  Modal,
  Pagination,
  Select,
  Spin,
  Table,
} from "antd";
import type { MenuProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useHolidayList, HOLIDAY_MONTHS } from "@/features/holiday/hooks/useHolidayList";
import type { HolidayItem } from "@/features/holiday/types/holiday.types";
import {
  addHoliday,
  deleteHoliday,
  updateHoliday,
} from "@/features/holiday/services/holiday.service";
import { toastService } from "@/core/services/toast.service";

type HolidayFormValues = {
  title: string;
  date: dayjs.Dayjs;
};

export function HolidaysPageContent() {
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState<string | undefined>(undefined);

  const holidays = useHolidayList({ appliedSearch });

  const [form] = Form.useForm<HolidayFormValues>();
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  /** Set before opening modal; read in afterOpenChange after Form is mounted (destroyOnClose). */
  const modalIntentRef = useRef<{ mode: "add" } | { mode: "edit"; row: HolidayItem } | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HolidayItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const parseHolidayDate = (raw: unknown): dayjs.Dayjs => {
    if (raw == null || raw === "") return dayjs();
    if (dayjs.isDayjs(raw)) return raw.isValid() ? raw : dayjs();
    const d = dayjs(raw as string);
    return d.isValid() ? d : dayjs();
  };

  const applyModalFormValues = () => {
    const intent = modalIntentRef.current;
    if (!intent) return;
    if (intent.mode === "add") {
      form.resetFields();
      form.setFieldsValue({
        title: "",
        date: dayjs(),
      });
      return;
    }
    const row = intent.row;
    form.setFieldsValue({
      title: typeof row.title === "string" ? row.title : "",
      date: parseHolidayDate(row.date),
    });
  };

  const openAdd = () => {
    modalIntentRef.current = { mode: "add" };
    setIsEditMode(false);
    setEditingId(null);
    setSaveModalOpen(true);
  };

  const openEdit = (row: HolidayItem) => {
    modalIntentRef.current = { mode: "edit", row };
    setIsEditMode(true);
    setEditingId(row._id);
    setSaveModalOpen(true);
  };

  const closeSaveModal = () => {
    setSaveModalOpen(false);
    setIsEditMode(false);
    setEditingId(null);
    modalIntentRef.current = null;
    form.resetFields();
  };

  const submitHoliday = async () => {
    let values: HolidayFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const d = values.date;
    const dateStr = d.format("YYYY-MM-DD");
    const monthStr = d.format("MMMM");
    const yearStr = d.format("YYYY");
    const updatedAt = dayjs().toISOString();

    setSaveLoading(true);
    try {
      if (isEditMode && editingId) {
        await updateHoliday({
          _id: editingId,
          title: values.title.trim(),
          date: dateStr,
          month: monthStr,
          year: yearStr,
          updatedAt,
        });
        toastService.success("Holiday Successfully Edited");
      } else {
        await addHoliday({
          title: values.title.trim(),
          date: dateStr,
          month: monthStr,
          year: yearStr,
          createdAt: updatedAt,
          updatedAt,
        });
        toastService.success("Holiday Successfully Created");
      }
      closeSaveModal();
      holidays.refetch();
    } catch {
      // Interceptor surfaces API errors
    } finally {
      setSaveLoading(false);
    }
  };

  const openDelete = (row: HolidayItem) => {
    setDeleteTarget(row);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleteLoading(true);
    try {
      await deleteHoliday(deleteTarget._id);
      toastService.success("Holiday Deleted Successfully!");
      setDeleteModalOpen(false);
      setDeleteTarget(null);
      holidays.refetch();
    } catch {
      // Interceptor surfaces API errors
    } finally {
      setDeleteLoading(false);
    }
  };

  const onSearchInputChange = (value: string) => {
    setSearchDraft(value);
    if (value === "" && appliedSearch !== undefined) {
      setAppliedSearch(undefined);
      holidays.setPage(1);
    }
  };

  const onSearchPressEnter = () => {
    const t = searchDraft.trim();
    setAppliedSearch(t || undefined);
    holidays.setPage(1);
  };

  const monthOptions = [
    { value: "all", label: "All" },
    ...HOLIDAY_MONTHS.map((m) => ({ value: m, label: m })),
  ];

  const columns: ColumnsType<HolidayItem> = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (v: string) => (v ? dayjs(v).format("YYYY-MM-DD") : "—"),
    },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Month", dataIndex: "month", key: "month" },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_: unknown, row: HolidayItem) => {
        const menu: MenuProps = {
          items: [
            {
              key: "edit",
              label: "Edit",
              onClick: () => openEdit(row),
            },
            {
              key: "delete",
              label: "Delete",
              danger: true,
              onClick: () => openDelete(row),
            },
          ],
        };
        return (
          <Dropdown menu={menu} trigger={["click"]}>
            <Button type="primary" size="small" icon={<EditOutlined />} aria-label="Actions" />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Holidays</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Add Holiday
        </Button>
      </div>

      {holidays.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
          {holidays.error}
        </div>
      )}

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[200px] flex-1">
          <p className="mb-1 text-sm text-[var(--text-muted)]">Search</p>
          <Input
            placeholder="Search"
            value={searchDraft}
            allowClear
            prefix={<SearchOutlined className="text-neutral-400" />}
            onChange={(e) => onSearchInputChange(e.target.value)}
            onPressEnter={onSearchPressEnter}
            className="rounded-lg border-[var(--border)]"
          />
        </div>
        <div className="min-w-[180px]">
          <p className="mb-1 text-sm text-[var(--text-muted)]">Month</p>
          <Select
            placeholder="Choose Month"
            className="w-full"
            value={holidays.month}
            onChange={(v) => holidays.setMonth(String(v))}
            options={monthOptions}
          />
        </div>
        <div className="min-w-[160px]">
          <p className="mb-1 text-sm text-[var(--text-muted)]">Rows per page</p>
          <Select
            className="w-full"
            value={holidays.pageSize}
            onChange={(v) => holidays.setPageSize(Number(v))}
            options={holidays.pageSizeOptions.map((n) => ({
              value: n,
              label: `${n} rows`,
            }))}
          />
        </div>
      </div>

      <Spin spinning={holidays.loading}>
        <Table<HolidayItem>
          rowKey="_id"
          columns={columns}
          dataSource={holidays.list}
          pagination={false}
          locale={{
            emptyText: holidays.loading ? "Holidays Loading..." : "No Record Found",
          }}
        />
      </Spin>

      {holidays.list.length > 0 && (
        <div className="flex justify-center pt-2">
          <Pagination
            current={holidays.page}
            pageSize={holidays.pageSize}
            total={holidays.total}
            onChange={(p) => holidays.setPage(p)}
            showSizeChanger={false}
            showLessItems
          />
        </div>
      )}

      <Modal
        title={isEditMode ? "Edit Holiday" : "Add Holiday"}
        open={saveModalOpen}
        afterOpenChange={(open) => {
          if (open) applyModalFormValues();
        }}
        onCancel={closeSaveModal}
        onOk={submitHoliday}
        okText="Save"
        confirmLoading={saveLoading}
        destroyOnClose
        okButtonProps={{ disabled: saveLoading }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Holiday title" />
          </Form.Item>
          <Form.Item
            label="Date"
            name="date"
            rules={[{ required: true, message: "Date is required" }]}
          >
            <DatePicker className="w-full" format="YYYY-MM-DD" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Confirm Delete"
        open={deleteModalOpen}
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteModalOpen(false);
            setDeleteTarget(null);
          }
        }}
        onOk={confirmDelete}
        okText="Delete"
        cancelText="Cancel"
        confirmLoading={deleteLoading}
        okButtonProps={{ danger: true }}
        destroyOnClose
      >
        <p>Are you sure you want to delete {deleteTarget?.title ?? "this holiday"}?</p>
      </Modal>
    </div>
  );
}
