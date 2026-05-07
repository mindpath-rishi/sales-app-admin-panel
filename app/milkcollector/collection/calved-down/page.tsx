"use client";

import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Form, Select, Typography } from "antd";
import dayjs from "dayjs";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { addCalvedDown, listCows } from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";

export default function MilkcollectorCalvedDownPage() {
  const [cows, setCows] = useState<Array<{ value: string; label: string }>>([]);
  const [saving, setSaving] = useState(false);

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

  const onSubmit = async (values: { cowId: string; date: dayjs.Dayjs }) => {
    setSaving(true);
    try {
      await addCalvedDown({ cowId: values.cowId, date: values.date.toISOString() });
      toastService.success("Calved down updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <Card>
          <Typography.Title level={4}>Calved Down</Typography.Title>
          <Form layout="vertical" onFinish={onSubmit} className="max-w-md" initialValues={{ date: dayjs() }}>
            <Form.Item label="Cow" name="cowId" rules={[{ required: true }]}>
              <Select options={cows} showSearch />
            </Form.Item>
            <Form.Item label="Date" name="date" rules={[{ required: true }]}>
              <DatePicker className="w-full" />
            </Form.Item>
            <Button htmlType="submit" type="primary" loading={saving}>
              Submit
            </Button>
          </Form>
        </Card>
      </OrdersLayout>
    </RouteGuard>
  );
}
