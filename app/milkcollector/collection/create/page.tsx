"use client";

import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Form, Input, InputNumber, Select, Typography } from "antd";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { createCollection, listCows } from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";

export default function MilkcollectorCreateCollectionPage() {
  const [cows, setCows] = useState<Array<{ value: string; label: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await listCows();
      if (!mounted) return;
      setCows(result.map((c) => ({ value: c.cowId, label: `${c.cowId}${c.cowName ? ` - ${c.cowName}` : ""}` })));
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const onSubmit = async (values: {
    collectionDate: dayjs.Dayjs;
    cowId: string;
    am?: number;
    pm?: number;
    remark?: string;
  }) => {
    setSaving(true);
    try {
      await createCollection({
        collectionDate: values.collectionDate.toISOString(),
        createdAt: new Date().toISOString(),
        cowId: values.cowId,
        sessions: {
          AM: Number(values.am ?? 0),
          PM: Number(values.pm ?? 0),
        },
        remark: values.remark,
      });
      toastService.success("Collection created successfully.");
      form.resetFields();
    } catch (err) {
      console.error("create collection failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <Card>
          <Typography.Title level={4}>Create Cow Milk Collection</Typography.Title>
          <Form layout="vertical" form={form} onFinish={onSubmit} initialValues={{ collectionDate: dayjs() }}>
            <Form.Item label="Collection Date" name="collectionDate" rules={[{ required: true }]}>
              <DatePicker className="w-full max-w-xs" />
            </Form.Item>
            <Form.Item label="Cow" name="cowId" rules={[{ required: true }]}>
              <Select options={cows} showSearch placeholder="Select cow" className="max-w-md" />
            </Form.Item>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 max-w-md">
              <Form.Item label="AM Milk (Ltr)" name="am">
                <InputNumber min={0} className="w-full" />
              </Form.Item>
              <Form.Item label="PM Milk (Ltr)" name="pm">
                <InputNumber min={0} className="w-full" />
              </Form.Item>
            </div>
            <Form.Item label="Remark" name="remark">
              <Input.TextArea rows={3} className="max-w-xl" />
            </Form.Item>
            <Button htmlType="submit" type="primary" loading={saving}>
              Save
            </Button>
          </Form>
        </Card>
      </OrdersLayout>
    </RouteGuard>
  );
}
