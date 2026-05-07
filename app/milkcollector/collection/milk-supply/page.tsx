"use client";

import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Form, InputNumber, Modal, Space, Table, Typography } from "antd";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import {
  createMilkSupply,
  listMilkSupply,
  updateMilkSupply,
} from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";

type Row = { _id: string; date?: string; milkInLtr?: number; createdAt?: string; updatedAt?: string };

export default function MilkcollectorMilkSupplyPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [from, setFrom] = useState(dayjs().subtract(7, "day"));
  const [to, setTo] = useState(dayjs());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const [edit, setEdit] = useState<Row | null>(null);
  const [editValue, setEditValue] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const data = await listMilkSupply({
        fromDate: from.startOf("day").toISOString(),
        toDate: to.endOf("day").toISOString(),
      });
      setRows(data as Row[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from.valueOf(), to.valueOf()]);

  const onSubmit = async (values: { date: dayjs.Dayjs; milkInLtr: number }) => {
    setSaving(true);
    try {
      await createMilkSupply({
        date: values.date.toISOString(),
        milkInLtr: Number(values.milkInLtr),
        createdAt: new Date().toISOString(),
      });
      toastService.success("Milk supply added.");
      form.resetFields();
      await load();
    } finally {
      setSaving(false);
    }
  };

  const onSaveEdit = async () => {
    if (!edit?._id) return;
    await updateMilkSupply(edit._id, { milkInLtr: editValue, updatedAt: new Date().toISOString() });
    toastService.success("Milk supply updated.");
    setEdit(null);
    await load();
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <Card>
          <Typography.Title level={4}>Milk Supply</Typography.Title>
          <Form form={form} layout="inline" className="mb-4 gap-2" onFinish={onSubmit} initialValues={{ date: dayjs() }}>
            <Form.Item name="date" rules={[{ required: true }]}>
              <DatePicker />
            </Form.Item>
            <Form.Item name="milkInLtr" rules={[{ required: true }]}>
              <InputNumber min={0} placeholder="Milk Ltr" />
            </Form.Item>
            <Button htmlType="submit" type="primary" loading={saving}>
              Add
            </Button>
          </Form>
          <Space className="mb-3">
            <DatePicker value={from} onChange={(d) => d && setFrom(d)} />
            <DatePicker value={to} onChange={(d) => d && setTo(d)} />
            <Button onClick={() => void load()}>Refresh</Button>
          </Space>
          <Table<Row>
            rowKey="_id"
            loading={loading}
            dataSource={rows}
            columns={[
              { title: "Date", dataIndex: "date" },
              { title: "Milk (Ltr)", dataIndex: "milkInLtr" },
              { title: "Updated At", dataIndex: "updatedAt" },
              {
                title: "Action",
                render: (_, row) => (
                  <Button
                    size="small"
                    onClick={() => {
                      setEdit(row);
                      setEditValue(Number(row.milkInLtr ?? 0));
                    }}
                  >
                    Edit
                  </Button>
                ),
              },
            ]}
          />
        </Card>
        <Modal open={!!edit} onCancel={() => setEdit(null)} onOk={() => void onSaveEdit()} title="Edit Milk Supply">
          <InputNumber min={0} className="w-full" value={editValue} onChange={(v) => setEditValue(Number(v ?? 0))} />
        </Modal>
      </OrdersLayout>
    </RouteGuard>
  );
}
