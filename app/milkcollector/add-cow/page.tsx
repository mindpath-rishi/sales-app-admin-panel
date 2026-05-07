"use client";

import { useState } from "react";
import { Button, Card, Form, Input, Typography } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { addCow, bulkAddCow } from "@/features/milkcollector/services/milkcollector.service";
import { toastService } from "@/core/services/toast.service";

export default function MilkcollectorAddCowPage() {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const onAddSingle = async (values: { cowId: string; cowName?: string }) => {
    setSaving(true);
    try {
      await addCow({
        cowId: values.cowId,
        cowName: values.cowName,
        createdAt: new Date().toISOString(),
      });
      toastService.success("Cow added.");
    } finally {
      setSaving(false);
    }
  };

  const onBulkFile = async (file: File) => {
    setUploading(true);
    try {
      await bulkAddCow(file);
      toastService.success("Bulk upload completed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <RouteGuard>
      <OrdersLayout>
        <div className="space-y-4">
          <Card>
            <Typography.Title level={4}>Add Cow</Typography.Title>
            <Form layout="vertical" className="max-w-md" onFinish={onAddSingle}>
              <Form.Item name="cowId" label="Cow ID" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="cowName" label="Cow Name">
                <Input />
              </Form.Item>
              <Button htmlType="submit" type="primary" loading={saving}>
                Add
              </Button>
            </Form>
          </Card>
          <Card>
            <Typography.Title level={5}>Bulk Upload Cows</Typography.Title>
            <input
              id="bulkCowUpload"
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onBulkFile(file);
                e.target.value = "";
              }}
            />
            <Button
              icon={<UploadOutlined />}
              loading={uploading}
              onClick={() => document.getElementById("bulkCowUpload")?.click()}
            >
              Upload Excel
            </Button>
          </Card>
        </div>
      </OrdersLayout>
    </RouteGuard>
  );
}
