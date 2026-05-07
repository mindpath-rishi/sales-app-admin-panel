"use client";

import { useEffect, useState } from "react";
import { Tabs, Modal, Form, Input } from "antd";
import { RouteGuard } from "@/core/components/RouteGuard";
import { CategoriesLayout } from "@/features/category/components/CategoriesLayout";
import { ParentCategoryFilters } from "@/features/category/components/ParentCategoryFilters";
import { ParentCategoryTable } from "@/features/category/components/ParentCategoryTable";
import { ChildCategoryFilters } from "@/features/category/components/ChildCategoryFilters";
import { ChildCategoryTable } from "@/features/category/components/ChildCategoryTable";
import { useParentCategoryList } from "@/features/category/hooks/useParentCategoryList";
import { useChildCategoryList } from "@/features/category/hooks/useChildCategoryList";
import { useParentCategoriesForFilter } from "@/features/category/hooks/useParentCategoriesForFilter";
import { toastService } from "@/core/services/toast.service";
import {
  createCategory,
  deleteCategory,
  getCurrentTimestamp,
  updateCategory,
  type ParentCategoryItem,
  type ChildCategoryItem,
} from "@/features/category/services/category.service";
import { FileUploadModal } from "@/shared/components/FileUploadModal/FileUploadModal";
import type { UploadContext } from "@/shared/components/FileUploadModal/upload-config";

export default function CategoriesPage() {
  const parent = useParentCategoryList();
  const child = useChildCategoryList();
  const { parents: parentOptions, loading: parentsLoading, refetch: refetchParentOptions } =
    useParentCategoriesForFilter();

  const [activeTab, setActiveTab] = useState<string>("parent");

  useEffect(() => {
    if (activeTab !== "child") return;
    if (child.parentId) return;
    if (!parentOptions.length) return;
    child.setParentId(parentOptions[0]._id);
    child.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, child.parentId, parentOptions]);

  const [parentForm] = Form.useForm<{ name: string }>();
  const [childForm] = Form.useForm<{ name: string }>();

  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [childModalOpen, setChildModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadContext, setUploadContext] = useState<UploadContext | null>(null);

  const [isEditParentMode, setIsEditParentMode] = useState(false);
  const [isEditChildMode, setIsEditChildMode] = useState(false);

  const [selectedForEdit, setSelectedForEdit] = useState<ParentCategoryItem | ChildCategoryItem | null>(null);
  const [selectedForDelete, setSelectedForDelete] = useState<ParentCategoryItem | ChildCategoryItem | null>(null);

  const selectedParentForChild =
    parentOptions.find((p) => p._id === child.parentId) ??
    parentOptions.find((p) => p._id === selectedForEdit?.parentCategoryId);

  const openAddParent = () => {
    setIsEditParentMode(false);
    setSelectedForEdit(null);
    parentForm.setFieldsValue({ name: "" });
    setParentModalOpen(true);
  };

  const openEditParent = (row: ParentCategoryItem) => {
    setIsEditParentMode(true);
    setSelectedForEdit(row);
    parentForm.setFieldsValue({ name: row.name ?? "" });
    setParentModalOpen(true);
  };

  const closeParentModal = () => {
    setParentModalOpen(false);
    setIsEditParentMode(false);
    setSelectedForEdit(null);
    parentForm.resetFields();
  };

  const submitParent = async () => {
    const values = await parentForm.validateFields();
    try {
      if (isEditParentMode && selectedForEdit) {
        await updateCategory(
          { name: values.name, lastUpdatedAt: getCurrentTimestamp() },
          selectedForEdit._id,
        );
        toastService.success("Parent Category Updated Successfully!");
      } else {
        await createCategory({
          type: "parent",
          name: values.name,
          parentCategoryId: "",
          lastUpdatedAt: getCurrentTimestamp(),
        });
        toastService.success("Parent Category Added Successfully!");
      }
      closeParentModal();
      parent.setPage(1);
      parent.refetch();
      refetchParentOptions();
    } catch (err: unknown) {
      console.error("Parent category save failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to save parent category");
    }
  };

  const openAddChild = () => {
    setIsEditChildMode(false);
    setSelectedForEdit(null);
    childForm.setFieldsValue({ name: "" });
    setChildModalOpen(true);
  };

  const openEditChild = (row: ChildCategoryItem) => {
    setIsEditChildMode(true);
    setSelectedForEdit(row);
    childForm.setFieldsValue({ name: row.name ?? "" });
    setChildModalOpen(true);
  };

  const closeChildModal = () => {
    setChildModalOpen(false);
    setIsEditChildMode(false);
    setSelectedForEdit(null);
    childForm.resetFields();
  };

  const submitChild = async () => {
    const values = await childForm.validateFields();
    const parentId = isEditChildMode
      ? String((selectedForEdit as ChildCategoryItem | null)?.parentCategoryId ?? child.parentId)
      : child.parentId;
    if (!parentId) {
      toastService.error("Please select a parent category first.");
      return;
    }
    try {
      if (isEditChildMode && selectedForEdit) {
        await updateCategory(
          { name: values.name, lastUpdatedAt: getCurrentTimestamp() },
          selectedForEdit._id,
        );
        toastService.success("Child Category Updated Successfully!");
      } else {
        await createCategory({
          type: "child",
          name: values.name,
          parentCategoryId: parentId,
          lastUpdatedAt: getCurrentTimestamp(),
        });
        toastService.success("Child Category Added Successfully!");
      }
      closeChildModal();
      child.setPage(1);
      child.refetch();
      refetchParentOptions();
    } catch (err: unknown) {
      console.error("Child category save failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to save child category");
    }
  };

  const openDelete = (row: ParentCategoryItem | ChildCategoryItem) => {
    setSelectedForDelete(row);
    setDeleteModalOpen(true);
  };

  const closeDelete = () => {
    setDeleteModalOpen(false);
    setSelectedForDelete(null);
  };

  const confirmDelete = async () => {
    if (!selectedForDelete) return;
    try {
      await deleteCategory(selectedForDelete._id);
      toastService.success("Category Deleted Successfully!");
      closeDelete();
      if (selectedForDelete.type === "parent") {
        parent.setPage(1);
        parent.refetch();
        refetchParentOptions();
      } else {
        child.setPage(1);
        child.refetch();
      }
    } catch (err: unknown) {
      console.error("Delete category failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to delete category");
    }
  };

  const openCategoryUpload = () => {
    setUploadContext("Category");
    setUploadModalOpen(true);
  };

  const closeCategoryUpload = () => {
    setUploadModalOpen(false);
    setUploadContext(null);
  };

  const onCategoryUploadSuccess = () => {
    closeCategoryUpload();
    parent.setPage(1);
    child.setPage(1);
    parent.refetch();
    child.refetch();
    refetchParentOptions();
  };

  return (
    <RouteGuard>
      <CategoriesLayout>
        <div className="space-y-4">
          {/* <div className="flex justify-end">
            <Button icon={<UploadOutlined />} disabled>
              Upload Categories
            </Button>
          </div> */}

          <Tabs
            defaultActiveKey="parent"
            onChange={(key) => setActiveTab(key)}
            items={[
              {
                key: "parent",
                label: "Parent",
                children: (
                  <div className="space-y-4 pt-2">
                    {parent.error && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
                        {parent.error}
                      </div>
                    )}
                    <ParentCategoryFilters
                      search={parent.search}
                      onSearchChange={parent.setSearch}
                      pageSize={parent.pageSize}
                      onPageSizeChange={parent.setPageSize}
                      pageSizeOptions={parent.pageSizeOptions}
                      onAddNew={openAddParent}
                      onUpload={openCategoryUpload}
                    />
                    <ParentCategoryTable
                      dataSource={parent.list}
                      loading={parent.loading}
                      onEdit={openEditParent}
                      onDelete={openDelete}
                      pagination={{
                        current: parent.page,
                        pageSize: parent.pageSize,
                        total: parent.total,
                        onChange: (p, size) => {
                          parent.setPage(p);
                          if (size !== parent.pageSize) parent.setPageSize(size);
                        },
                      }}
                    />
                  </div>
                ),
              },
              {
                key: "child",
                label: "Child Categories",
                children: (
                  <div className="space-y-4 pt-2">
                    {child.error && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
                        {child.error}
                      </div>
                    )}
                    <ChildCategoryFilters
                      parentId={child.parentId}
                      onParentIdChange={(id) => {
                        child.setParentId(id);
                        child.setPage(1);
                      }}
                      parents={parentOptions}
                      parentsLoading={parentsLoading}
                      search={child.search}
                      onSearchChange={child.setSearch}
                      pageSize={child.pageSize}
                      onPageSizeChange={child.setPageSize}
                      pageSizeOptions={child.pageSizeOptions}
                      onAddNew={openAddChild}
                    />
                    <ChildCategoryTable
                      dataSource={child.list}
                      loading={child.loading}
                      parentId={child.parentId}
                      onEdit={openEditChild}
                      onDelete={openDelete}
                      pagination={{
                        current: child.page,
                        pageSize: child.pageSize,
                        total: child.total,
                        onChange: (p, size) => {
                          child.setPage(p);
                          if (size !== child.pageSize) child.setPageSize(size);
                        },
                      }}
                    />
                  </div>
                ),
              },
            ]}
          />
        </div>

        <Modal
          title={isEditParentMode ? "Edit Parent Category" : "Add New Parent Category"}
          open={parentModalOpen}
          onCancel={closeParentModal}
          onOk={submitParent}
          okText="Save"
          destroyOnClose
          okButtonProps={{ disabled: false }}
        >
          <Form form={parentForm} layout="vertical">
            <Form.Item
              label="Category Name"
              name="name"
              rules={[{ required: true, message: "Category name is required" }]}
            >
              <Input placeholder="Enter category name here" />
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          title={isEditChildMode ? "Edit Child Category" : "Add New Child Category"}
          open={childModalOpen}
          onCancel={closeChildModal}
          onOk={submitChild}
          okText="Save"
          destroyOnClose
        >
          <Form form={childForm} layout="vertical">
            <Form.Item label="Parent Category">
              <Input
                value={selectedParentForChild?.name ?? selectedParentForChild?._id ?? "—"}
                disabled
              />
            </Form.Item>
            <Form.Item
              label="Child Category Name"
              name="name"
              rules={[{ required: true, message: "Child category name is required" }]}
            >
              <Input />
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          title="Confirm Delete"
          open={deleteModalOpen}
          onCancel={closeDelete}
          onOk={confirmDelete}
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
          destroyOnClose
        >
          <p>Are you sure you want to delete this?</p>
        </Modal>
        <FileUploadModal
          open={uploadModalOpen}
          context={uploadContext}
          onCancel={closeCategoryUpload}
          onSuccess={onCategoryUploadSuccess}
        />
      </CategoriesLayout>
    </RouteGuard>
  );
}
