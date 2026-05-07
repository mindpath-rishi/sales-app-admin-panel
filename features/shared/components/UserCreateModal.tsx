"use client";

import { useState } from "react";
import { Modal, Form, Input, Select } from "antd";
import type { ProvinceItem as CustomerProvinceItem } from "@/features/customers/services/customer.service";
import type { ProvinceItem as ExecutiveProvinceItem } from "@/features/executives/services/executive.service";
import {
  EXECUTIVE_USER_TYPE_CREATE_OPTIONS,
  type ExecutiveUserTypeValue,
} from "@/features/executives/constants/executiveUserTypes";
import { createUser, type CreateUserPayload } from "@/features/shared/services/user.service";
import { toastService } from "@/core/services/toast.service";

type SimpleProvince =
  | CustomerProvinceItem
  | ExecutiveProvinceItem
  | {
      _id?: string;
      name?: string;
      province?: string;
      [key: string]: unknown;
    };

export type UserTypeOption = ExecutiveUserTypeValue;

type UserCreateFormValues = {
  userType: ExecutiveUserTypeValue;
  userLoginId: string;
  name: string;
  password: string;
  channel: string;
  externalId: string;
  country: string;
  province: string;
};

type UserCreateModalProps = {
  open: boolean;
  onClose: () => void;
  provinces: SimpleProvince[];
  defaultUserType?: UserTypeOption;
  onSuccess?: () => void;
};

export function UserCreateModal({
  open,
  onClose,
  provinces,
  defaultUserType = "SALESMAN",
  onSuccess,
}: UserCreateModalProps) {
  const [form] = Form.useForm<UserCreateFormValues>();
  const [loading, setLoading] = useState(false);

  const handleCancel = () => {
    if (loading) return;
    form.resetFields();
    onClose();
  };

  const handleFinish = async (values: UserCreateFormValues) => {
    setLoading(true);
    try {
      const payload: CreateUserPayload = {
        userLoginId: values.userLoginId,
        password: values.password,
        channel: values.channel,
        externalId: values.externalId,
        country: values.country,
        province: values.province,
        name: values.name,
        userType: values.userType,
        lastUpdatedAt: Date.now(),
      };

      const res = await createUser(payload);
      toastService.success(res?.message ?? "User created successfully");
      form.resetFields();
      onClose();
      onSuccess?.();
    } catch (err) {
      // Error toast is handled globally by axios interceptor
      console.error("Create user failed", err);
    } finally {
      setLoading(false);
    }
  };

  const provinceOptions = provinces
    .map((p) => (p.province ?? (p as { name?: string }).name ?? (p as { _id?: string })._id) as
      | string
      | undefined)
    .filter((value): value is string => !!value)
    .map((value) => ({ value, label: value }));

  return (
    <Modal
      title="Create Sales User"
      open={open}
      onCancel={handleCancel}
      onOk={() => form.submit()}
      okText="Save"
      confirmLoading={loading}
      destroyOnHidden
    >
      <Form<UserCreateFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          userType: defaultUserType,
        }}
        autoComplete="off"
      >
        <Form.Item<UserCreateFormValues>
          label="User Type"
          name="userType"
          rules={[{ required: true, message: "User type is required" }]}
        >
          <Select<ExecutiveUserTypeValue> options={EXECUTIVE_USER_TYPE_CREATE_OPTIONS} />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="User Login ID"
          name="userLoginId"
          rules={[
            { required: true, message: "User Login ID is required" },
            {
              pattern: /^\S*$/,
              message: "Spaces are not allowed",
            },
          ]}
        >
          <Input autoComplete="off" />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="Name"
          name="name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="Password"
          name="password"
          rules={[
            { required: true, message: "Password is required" },
            {
              pattern: /^\S*$/,
              message: "Spaces are not allowed",
            },
            {
              min: 5,
              message: "Password must be at least 5 characters",
            },
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="Channel"
          name="channel"
          rules={[{ required: true, message: "Channel is required" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="External ID"
          name="externalId"
          rules={[{ required: true, message: "External ID is required" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="Country"
          name="country"
          rules={[{ required: true, message: "Country is required" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item<UserCreateFormValues>
          label="Province"
          name="province"
          rules={[{ required: true, message: "Province is required" }]}
        >
          <Select placeholder="Select province" options={provinceOptions} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

