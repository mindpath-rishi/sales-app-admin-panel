"use client";

import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Form, Input, InputNumber, Space, Table, Typography } from "antd";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { useAuth } from "@/core/hooks/useAuth";
import { createOtherMilk, fetchOtherMilk } from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";

export default function MilkcollectorOtherMilkPage() {
  const { user } = useAuth();
  const [from, setFrom] = useState(dayjs().subtract(7, "day"));
  const [to, setTo] = useState(dayjs());
  const [rows, setRows] = useState<Array<{ _id: string; collectionDate?: string; milkLiter?: number; remark?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    if (!user?.externalId) return;
    setLoading(true);
    try {
      const res = await fetchOtherMilk({
        fromDate: from.startOf("day").toISOString(),
        toDate: to.endOf("day").toISOString(),
        externalId: user.externalId,
      });
      setRows(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.externalId, from.valueOf(), to.valueOf()]);

  const onSubmit = async (values: { collectionDate: dayjs.Dayjs; milkLiter: number; remark?: string }) => {
    setSaving(true);
    try {
      await createOtherMilk({
        collectionDate: values.collectionDate.toISOString(),
        createdAt: new Date().toISOString(),
        milkLiter: Number(values.milkLiter),
        remark: values.remark,
        isOtherMilk: true,
      });
      toastService.success("Other milk saved.");
      form.resetFields();
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <Card>
          <Typography.Title level={4}>Other Cow Milk</Typography.Title>
          <Form form={form} layout="inline" onFinish={onSubmit} className="mb-4 gap-2" initialValues={{ collectionDate: dayjs() }}>
            <Form.Item name="collectionDate" rules={[{ required: true }]}>
              <DatePicker />
            </Form.Item>
            <Form.Item name="milkLiter" rules={[{ required: true }]}>
              <InputNumber min={0} placeholder="Milk Ltr" />
            </Form.Item>
            <Form.Item name="remark">
              <Input placeholder="Remark" />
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
          <Table
            rowKey="_id"
            loading={loading}
            dataSource={rows}
            columns={[
              { title: "Date", dataIndex: "collectionDate" },
              { title: "Milk (Ltr)", dataIndex: "milkLiter" },
              { title: "Remark", dataIndex: "remark" },
            ]}
          />
        </Card>
      </OrdersLayout>
    </RouteGuard>
  );
}
