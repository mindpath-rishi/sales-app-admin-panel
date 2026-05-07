"use client";

import { useState } from "react";
import { Form, Input, Modal } from "antd";
import { createFeed } from "@/features/feeds/services/feeds.service";
import type { FeedItem } from "@/features/feeds/types/feeds.types";

type AddFeedModalProps = {
  open: boolean;
  userName: string;
  externalId: string;
  onCancel: () => void;
  onSuccess: () => void;
};

const nonWhitespaceRule = {
  pattern: /\S/,
  message: "Cannot be only whitespace",
};

export function AddFeedModal({ open, userName, externalId, onCancel, onSuccess }: AddFeedModalProps) {
  const [form] = Form.useForm<{ title: string; description: string }>();
  const [submitting, setSubmitting] = useState(false);

  const handleOk = async () => {
    try {
      setSubmitting(true);
      const values = await form.validateFields();
      await createFeed({
        date: Date.now(),
        userName,
        externalId,
        feedsType: values.title.trim(),
        description: values.description.trim(),
      });
      form.resetFields();
      onSuccess();
    } catch {
      // validation errors or API errors (interceptor may toast)
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Add Feeds"
      open={open}
      onCancel={onCancel}
      onOk={() => void handleOk()}
      confirmLoading={submitting}
      okText="Save"
      width={640}
      destroyOnClose
      afterOpenChange={(next) => {
        if (!next) form.resetFields();
      }}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Title"
          name="title"
          rules={[{ required: true, message: "Title is required" }, nonWhitespaceRule]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: "Description is required" }, nonWhitespaceRule]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

type ViewFeedModalProps = {
  open: boolean;
  feed: FeedItem | null;
  onClose: () => void;
};

export function ViewFeedModal({ open, feed, onClose }: ViewFeedModalProps) {
  return (
    <Modal title="Feeds" open={open} onCancel={onClose} footer={null} destroyOnClose>
      {feed && (
        <div className="space-y-4">
          <div>
            <h5 className="mb-1 font-medium text-neutral-900 dark:text-neutral-100">Title</h5>
            <p className="text-neutral-700 dark:text-neutral-300">{feed.feedsType}</p>
          </div>
          <div>
            <h5 className="mb-1 font-medium text-neutral-900 dark:text-neutral-100">Description</h5>
            <p className="whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">{feed.description}</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
