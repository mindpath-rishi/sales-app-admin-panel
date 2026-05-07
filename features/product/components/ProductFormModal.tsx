"use client";

import { useEffect, useState } from "react";
import { Form, Input, InputNumber, Modal, Select } from "antd";
import type { ParentCategoryItem, ChildCategoryItem } from "@/features/category/services/category.service";
import { getChildCategoriesForProductFilter } from "@/features/product/services/product.service";
import type { CreateProductPayload, ProductItem } from "@/features/product/types/product.types";

type ProductFormValues = Omit<CreateProductPayload, "priceType" | "lastUpdatedAt">;

type ProductFormModalProps = {
  open: boolean;
  mode: "add" | "edit";
  parents: ParentCategoryItem[];
  selectedParentId: string;
  selectedChildId: string;
  initialProduct?: ProductItem | null;
  onCancel: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void> | void;
};

export function ProductFormModal({
  open,
  mode,
  parents,
  selectedParentId,
  selectedChildId,
  initialProduct,
  onCancel,
  onSubmit,
}: ProductFormModalProps) {
  const [form] = Form.useForm<ProductFormValues>();
  const [modalChildCategories, setModalChildCategories] = useState<ChildCategoryItem[]>([]);
  const [childCategoriesLoading, setChildCategoriesLoading] = useState(false);

  const isEdit = mode === "edit";
  const parentCategoryIdWatched = Form.useWatch("parentCategoryId", form);

  useEffect(() => {
    if (!open) {
      setModalChildCategories([]);
      return;
    }
    const pid = parentCategoryIdWatched;
    if (!pid) {
      setModalChildCategories([]);
      form.setFieldsValue({ categoryId: undefined });
      return;
    }

    let cancelled = false;
    setChildCategoriesLoading(true);
    getChildCategoriesForProductFilter(String(pid))
      .then((res) => {
        if (cancelled) return;
        const first = res?.body?.[0];
        const list = first?.data ?? [];
        setModalChildCategories(list);
        const currentChild = form.getFieldValue("categoryId") as string | undefined;
        const stillValid = currentChild && list.some((c) => c._id === currentChild);
        if (!stillValid) {
          form.setFieldsValue({ categoryId: list[0]?._id });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setModalChildCategories([]);
          form.setFieldsValue({ categoryId: undefined });
        }
      })
      .finally(() => {
        if (!cancelled) setChildCategoriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, parentCategoryIdWatched, form]);

  return (
    <Modal
      title={isEdit ? "Edit Product" : "Add Product"}
      open={open}
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        await onSubmit(values);
      }}
      okText="Save"
      destroyOnClose
      width={860}
      afterOpenChange={(next) => {
        if (!next) return;
        const fp = initialProduct?.isFocusedPack;
        const focused =
          fp === "Y" || fp === "N" ? String(fp) : "N";
        form.setFieldsValue({
          parentCategoryId: String(initialProduct?.parentCategoryId ?? selectedParentId ?? ""),
          categoryId: String(initialProduct?.categoryId ?? selectedChildId ?? ""),
          name: String(initialProduct?.name ?? ""),
          productCode: String(initialProduct?.productCode ?? ""),
          productSysCode: String(initialProduct?.productSysCode ?? ""),
          price: Number(initialProduct?.price ?? 0) || undefined,
          packType: String(initialProduct?.packType ?? ""),
          netWeight: Number(initialProduct?.netWeight ?? 0) || undefined,
          currentCaseSize: Number(initialProduct?.currentCaseSize ?? 0) || undefined,
          unit: String(initialProduct?.unit ?? ""),
          isFocusedPack: focused,
        });
      }}
    >
      <Form form={form} layout="vertical">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Form.Item
            label="Parent Category"
            name="parentCategoryId"
            rules={[{ required: true, message: "Parent category is required" }]}
          >
            <Select options={parents.map((p) => ({ value: p._id, label: p.name }))} />
          </Form.Item>

          <Form.Item
            label="Child Category"
            name="categoryId"
            rules={[{ required: true, message: "Child category is required" }]}
          >
            <Select
              loading={childCategoriesLoading}
              disabled={!parentCategoryIdWatched || childCategoriesLoading}
              options={modalChildCategories.map((c) => ({ value: c._id, label: c.name }))}
              placeholder={parentCategoryIdWatched ? "Choose child category" : "Select parent first"}
            />
          </Form.Item>

          <Form.Item
            label="Product Name"
            name="name"
            rules={[{ required: true, message: "Product name is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Product Code"
            name="productCode"
            rules={[{ required: true, message: "Product code is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="System Code"
            name="productSysCode"
            rules={[{ required: true, message: "System code is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Price"
            name="price"
            rules={[{ required: true, message: "Price is required" }]}
          >
            <InputNumber className="w-full" min={0} />
          </Form.Item>

          <Form.Item label="Pack Type" name="packType">
            <Input disabled={isEdit} />
          </Form.Item>

          <Form.Item
            label="Net Weight"
            name="netWeight"
            rules={[{ required: true, message: "Net weight is required" }]}
          >
            <InputNumber className="w-full" min={0} disabled={isEdit} />
          </Form.Item>

          <Form.Item
            label="Current Case Size"
            name="currentCaseSize"
            rules={[{ required: true, message: "Current case size is required" }]}
          >
            <InputNumber className="w-full" min={0} disabled={isEdit} />
          </Form.Item>

          <Form.Item
            label="Unit"
            name="unit"
            rules={[{ required: true, message: "Unit is required" }]}
          >
            <Input disabled={isEdit} />
          </Form.Item>

          <Form.Item label="Is Focused Pack" name="isFocusedPack">
            <Select
              options={[
                { value: "Y", label: "Y" },
                { value: "N", label: "N" },
              ]}
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}

