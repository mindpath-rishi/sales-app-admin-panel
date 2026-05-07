"use client";

import { Form, Input, InputNumber, Modal, Select } from "antd";
import type { ParentCategoryItem, ChildCategoryItem } from "@/features/category/services/category.service";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";

export type DgCompModalMode = "addDg" | "addComp" | "editDg" | "editComp";

type DgCompFormModalProps = {
  open: boolean;
  mode: DgCompModalMode;
  parents: ParentCategoryItem[];
  childCategories: ChildCategoryItem[];
  initialProduct?: DgCompProductItem | null;
  prePopulated?: { masterCode?: string; tkProductCode?: string } | null;
  onCancel: () => void;
  onSubmit: (
    payload: DgCompProductItem,
    meta?: { masterCode?: string; tkProductCode?: string },
  ) => Promise<void> | void;
};

type FormValues = {
  brand: string;
  masterCode: string;
  masterName: string;
  productName: string;
  productCode: string;
  productCategory: string;
  subCategory: string;
  caseSize: number;
  unitSize: string;
};

export function DgCompFormModal({
  open,
  mode,
  parents,
  childCategories,
  initialProduct,
  prePopulated,
  onCancel,
  onSubmit,
}: DgCompFormModalProps) {
  const [form] = Form.useForm<FormValues>();

  const isEditDg = mode === "editDg";
  const isEdit = mode === "editDg" || mode === "editComp";
  const isAddComp = mode === "addComp";

  const title =
    mode === "addDg"
      ? "Add DG Product"
      : mode === "addComp"
        ? "Add Comp Product"
        : mode === "editDg"
          ? "Edit DG Product"
          : "Edit Comp Product";

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        const payload: DgCompProductItem = {
          _id: initialProduct?._id,
          masterCode: values.masterCode,
          masterName: values.masterName,
          productCategory: values.productCategory,
          subCategory: values.subCategory,
          unitSize: values.unitSize,
          caseSize: values.caseSize,
          brand: values.brand,
          productName: values.productName,
        };
        if (!isEditDg) payload.productCode = values.productCode;
        if (!isEdit && mode !== "addComp") {
          payload.isDGproduct = "Y";
          payload.competitiveProduct = [];
        }
        if (isAddComp) payload.isDGproduct = "N";
        await onSubmit(payload, { masterCode: prePopulated?.masterCode, tkProductCode: prePopulated?.tkProductCode });
      }}
      okText="Save"
      destroyOnClose
      width={860}
      afterOpenChange={(next) => {
        if (!next) return;
        form.setFieldsValue({
          brand: String(initialProduct?.brand ?? initialProduct?.BRAND ?? ""),
          masterCode: String(prePopulated?.masterCode ?? initialProduct?.masterCode ?? ""),
          masterName: String(initialProduct?.masterName ?? ""),
          productName: String(initialProduct?.productName ?? ""),
          productCode: String(initialProduct?.productCode ?? ""),
          productCategory: String(initialProduct?.productCategory ?? ""),
          subCategory: String(initialProduct?.subCategory ?? ""),
          caseSize: Number(initialProduct?.caseSize ?? 0) || undefined,
          unitSize: String(initialProduct?.unitSize ?? ""),
        });
      }}
    >
      <Form form={form} layout="vertical">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Form.Item label="Brand" name="brand" rules={[{ required: true, message: "Brand is required" }]}>
            <Input />
          </Form.Item>

          <Form.Item
            label="Master Code"
            name="masterCode"
            rules={[{ required: true, message: "Master Code is required" }]}
          >
            <Input disabled={isEdit || isAddComp} />
          </Form.Item>

          <Form.Item
            label="Master Name"
            name="masterName"
            rules={[{ required: true, message: "Master Name is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Product Name"
            name="productName"
            rules={[{ required: true, message: "Product Name is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Product Code"
            name="productCode"
            rules={[{ required: !isEditDg, message: "Product Code is required" }]}
          >
            <Input disabled={isEditDg} />
          </Form.Item>

          <Form.Item
            label="Product Category"
            name="productCategory"
            rules={[{ required: true, message: "Product Category is required" }]}
          >
            <Select
              placeholder="Select Product Category"
              options={parents.map((p) => ({ value: p.name, label: p.name }))}
              allowClear={false}
            />
          </Form.Item>

          <Form.Item
            label="Sub Category"
            name="subCategory"
            rules={[{ required: true, message: "Sub Category is required" }]}
          >
            <Select
              placeholder="Select Sub Category"
              options={childCategories.map((c) => ({ value: c.name, label: c.name }))}
              allowClear={false}
            />
          </Form.Item>

          <Form.Item label="Case Size" name="caseSize" rules={[{ required: true, message: "Case Size is required" }]}>
            <InputNumber className="w-full" min={0} />
          </Form.Item>

          <Form.Item label="Unit Size" name="unitSize" rules={[{ required: true, message: "Unit Size is required" }]}>
            <Input />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}
