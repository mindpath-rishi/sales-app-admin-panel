"use client";

import { useCallback, useState } from "react";
import * as XLSX from "xlsx";
import { App, Button, Form, Input, Modal, Radio, Select, Spin } from "antd";
import { RouteGuard } from "@/core/components/RouteGuard";
import { CustomersLayout } from "@/features/customers/components/CustomersLayout";
import { CustomerListFilters } from "@/features/customers/components/CustomerListFilters";
import { CustomerListTable } from "@/features/customers/components/CustomerListTable";
import { useCustomerList } from "@/features/customers/hooks/useCustomerList";
import {
  createCustomer,
  type CreateCustomerPayload,
  type CustomerListItem,
  type CustomerDashboardItem,
  type ParentCategory,
  exportCustomerL3mStatus,
  exportCustomerSales,
  getCustomerDashboard,
  getParentCategories,
  updateCustomer,
  resetCustomerPassword,
  deleteCustomer,
} from "@/features/customers/services/customer.service";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import { formatNumberUS2, formatPercentUS2 } from "@/shared/utils/numberFormat";
import { FileUploadModal } from "@/shared/components/FileUploadModal/FileUploadModal";
import type { UploadContext } from "@/shared/components/FileUploadModal/upload-config";

type CreateCustomerFormValues = {
  userLoginId: string;
  password: string;
  channel: string;
  externalId: string;
  country: string;
  province: string;
  name: string;
  userType: string;
};

export default function CustomersPage() {
  const {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    search,
    province,
    setPage,
    setPageSize,
    setSearch,
    setProvince,
    pageSizeOptions,
    provinces,
    refetch,
  } = useCustomerList();

  const { user } = useAuth();
  const { modal } = App.useApp();
  const canAddCustomer = user?.userType === "ADMINHO";

  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = Form.useForm();

  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerListItem | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<CustomerDashboardItem | null>(null);
  const [parentCategories, setParentCategories] = useState<ParentCategory[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string | undefined>(undefined);
  const [editingCustomer, setEditingCustomer] = useState<CustomerListItem | null>(null);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportType, setExportType] = useState<"" | "sales" | "L3MStatus">("");
  const [exportLoading, setExportLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadContext, setUploadContext] = useState<UploadContext | null>(null);

  const exportProvinceParam = !province || province === "all" ? "All" : province;

  const handleOpenExportModal = useCallback(() => {
    setExportType("");
    setExportModalOpen(true);
  }, []);

  const handleCloseExportModal = useCallback(() => {
    setExportModalOpen(false);
    setExportType("");
  }, []);

  const handleConfirmExport = useCallback(async () => {
    if (!exportType) {
      toastService.error("Please select an export type.");
      return;
    }
    setExportLoading(true);
    try {
      if (exportType === "sales") {
        const res = await exportCustomerSales({
          search: search.trim() || undefined,
          province: exportProvinceParam,
        });
        if (res?.status === 200 && res.body) {
          XLSX.writeFile(res.body, "customer_list.xlsx");
        } else {
          toastService.error("Data not available.");
        }
      } else {
        const buffer = await exportCustomerL3mStatus();
        if (buffer && buffer.byteLength > 0) {
          const blob = new Blob([buffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "customer_status.xlsx";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } else {
          toastService.error("Data not available.");
        }
      }
      handleCloseExportModal();
    } catch (err) {
      console.error("Export failed", err);
      toastService.error("Data not available.");
    } finally {
      setExportLoading(false);
    }
  }, [exportType, search, exportProvinceParam, handleCloseExportModal]);

  const handleOpenAddCustomer = () => {
    if (!canAddCustomer) return;
    setEditingCustomer(null);
    setIsAddCustomerOpen(true);
    form.resetFields();
  };

  const handleOpenStatusUpload = () => {
    setUploadContext("Customer Status");
    setUploadModalOpen(true);
  };

  const handleCloseStatusUpload = () => {
    setUploadModalOpen(false);
    setUploadContext(null);
  };

  const handleStatusUploadSuccess = () => {
    handleCloseStatusUpload();
    refetch();
    setPage(1);
  };

  const handleCloseAddCustomer = () => {
    setIsAddCustomerOpen(false);
    setEditingCustomer(null);
    form.resetFields();
  };

  const handleSubmitCustomer = async (values: CreateCustomerFormValues) => {
    setCreateLoading(true);
    try {
      if (editingCustomer) {
        const customerWithExtra = editingCustomer as CustomerListItem & {
          channel?: string;
          country?: string;
        };
        const res = await updateCustomer({
          userLoginId: (editingCustomer.userLoginId ?? editingCustomer.externalId ?? "") as string,
          name: values.name,
          province: values.province,
          channel: customerWithExtra.channel ?? "",
          externalId: (editingCustomer.externalId ?? values.externalId) as string,
          country: customerWithExtra.country ?? "",
          userId: editingCustomer._id,
          userType: "CUSTOMER",
          lastUpdatedAt: Date.now(),
        });
        toastService.success(res?.message ?? "Customer updated successfully");
      } else {
        const payload: CreateCustomerPayload = {
          ...values,
          userType: "CUSTOMER",
          lastUpdatedAt: Date.now(),
        };
        const res = await createCustomer(payload);
        toastService.success(res?.message ?? "Customer created successfully");
      }
      handleCloseAddCustomer();
      refetch();
    } catch (err: unknown) {
      console.error("Create customer failed", err);
      // Error toast is handled globally by axios interceptor
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenEditCustomer = (customer: CustomerListItem) => {
    if (!canAddCustomer) return;
    setEditingCustomer(customer);
    setIsAddCustomerOpen(true);
    const customerWithExtra = customer as CustomerListItem & {
      channel?: string;
      country?: string;
    };

    form.setFieldsValue({
      userLoginId: (customer.userLoginId ?? customer.externalId ?? "") as string,
      name: customer.name as string,
      password: "",
      channel: customerWithExtra.channel ?? "",
      externalId: (customer.externalId ?? "") as string,
      country: customerWithExtra.country ?? "",
      province: (customer.province ?? "") as string,
    });
  };

  const handleResetPassword = (customer: CustomerListItem) => {
    if (!canAddCustomer) return;
    modal.confirm({
      title: "Reset password?",
      content: `Password for ${customer.name} will be reset to the default value.`,
      okText: "Reset",
      okType: "primary",
      onOk: async () => {
        try {
          await resetCustomerPassword(customer._id);
          toastService.success("Password reset to default successfully");
        } catch (err) {
          console.error("Reset password failed", err);
        }
      },
    });
  };

  const handleDeleteCustomer = (customer: CustomerListItem) => {
    if (!canAddCustomer) return;
    modal.confirm({
      title: "Delete customer?",
      content: `Are you sure you want to delete ${customer.name} (${customer.externalId ?? customer.userLoginId ?? customer._id})?`,
      okText: "Delete",
      okType: "danger",
      onOk: async () => {
        try {
          await deleteCustomer(customer._id);
          toastService.success("Customer deleted successfully");
          refetch();
        } catch (err) {
          console.error("Delete customer failed", err);
        }
      },
    });
  };

  const handleCloseDashboard = () => {
    setIsDashboardOpen(false);
    setSelectedCustomer(null);
    setDashboardData(null);
    setParentCategories([]);
    setDashboardError(null);
    setSelectedParentId(undefined);
  };

  const handleOpenDashboard = async (customer: CustomerListItem) => {
    setSelectedCustomer(customer);
    setIsDashboardOpen(true);
    setDashboardLoading(true);
    setDashboardError(null);
    setDashboardData(null);
    setParentCategories([]);
    setSelectedParentId(undefined);

    const externalId = customer.externalId ?? customer.userLoginId ?? customer._id;

    try {
      const [dashboardRes, parentRes] = await Promise.all([
        getCustomerDashboard(String(externalId)),
        getParentCategories(),
      ]);

      const item = dashboardRes.body?.[0] ?? null;
      setDashboardData(item);

      const parents = parentRes.body ?? [];
      setParentCategories(parents);
      setSelectedParentId("Total");
    } catch (err) {
      console.error("Failed to fetch customer dashboard data", err);
      setDashboardError("Failed to load dashboard data. Please try again.");
    } finally {
      setDashboardLoading(false);
    }
  };

  return (
    <RouteGuard>
      <CustomersLayout>
        <div className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}
          <CustomerListFilters
            search={search}
            onSearchChange={setSearch}
            province={province}
            onProvinceChange={setProvince}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            pageSizeOptions={pageSizeOptions}
            provinces={provinces}
            onExportCustomers={canAddCustomer ? handleOpenExportModal : undefined}
            onUpdateStatus={canAddCustomer ? handleOpenStatusUpload : undefined}
            onAddCustomer={handleOpenAddCustomer}
            canAddCustomer={canAddCustomer}
          />
          <FileUploadModal
            open={uploadModalOpen}
            context={uploadContext}
            onCancel={handleCloseStatusUpload}
            onSuccess={handleStatusUploadSuccess}
          />
          <Modal
            title="Select Type"
            open={exportModalOpen}
            onCancel={handleCloseExportModal}
            footer={[
              <Button key="cancel" onClick={handleCloseExportModal}>
                Cancel
              </Button>,
              <Button
                key="submit"
                type="primary"
                loading={exportLoading}
                onClick={() => void handleConfirmExport()}
              >
                Submit
              </Button>,
            ]}
            destroyOnHidden
          >
            <Radio.Group
              className="flex flex-col gap-2"
              value={exportType || undefined}
              onChange={(e) => setExportType(e.target.value)}
            >
              <Radio value="sales">Sales</Radio>
              <Radio value="L3MStatus">Customers Active/Inactive Status</Radio>
            </Radio.Group>
          </Modal>
          <CustomerListTable
            dataSource={list}
            loading={loading}
            pagination={{
              current: page,
              pageSize,
              total,
              onChange: (p, size) => {
                setPage(p);
                if (size !== pageSize) setPageSize(size);
              },
            }}
            onViewDashboard={handleOpenDashboard}
            onEditCustomer={handleOpenEditCustomer}
            onResetPassword={handleResetPassword}
            onDeleteCustomer={handleDeleteCustomer}
            showActions={canAddCustomer}
          />
          <Modal
            title={editingCustomer ? "Edit Customer" : "Add New Customer"}
            open={isAddCustomerOpen}
            onCancel={handleCloseAddCustomer}
            onOk={() => form.submit()}
            okText={editingCustomer ? "Update" : "Save"}
            confirmLoading={createLoading}
            destroyOnHidden
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmitCustomer}
              autoComplete="off"
              initialValues={{
                userType: "CUSTOMER",
              }}
            >
              <Form.Item
                label="User Type"
                name="userType"
                rules={[{ required: true, message: "User Type is required" }]}
              >
                <Select
                  options={[{ value: "CUSTOMER", label: "CUSTOMER" }]}
                  disabled
                />
              </Form.Item>

              {!editingCustomer && (
                <Form.Item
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
              )}

              <Form.Item
                label="Name"
                name="name"
                rules={[{ required: true, message: "Name is required" }]}
              >
                <Input />
              </Form.Item>

              {!editingCustomer && (
                <Form.Item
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
              )}

              {!editingCustomer && (
                <Form.Item
                  label="Channel"
                  name="channel"
                  rules={[{ required: true, message: "Channel is required" }]}
                >
                  <Input />
                </Form.Item>
              )}

              {!editingCustomer && (
                <Form.Item
                  label="External ID"
                  name="externalId"
                  rules={[{ required: true, message: "External ID is required" }]}
                >
                  <Input />
                </Form.Item>
              )}

              {!editingCustomer && (
                <Form.Item
                  label="Country"
                  name="country"
                  rules={[{ required: true, message: "Country is required" }]}
                >
                  <Input />
                </Form.Item>
              )}

              <Form.Item
                label="Province"
                name="province"
                rules={[{ required: true, message: "Province is required" }]}
              >
                <Select
                  placeholder="Select province"
                  options={provinces
                    .map((p) => p.province)
                    .filter((p): p is string => !!p)
                    .map((name) => ({ value: name, label: name }))}
                />
              </Form.Item>
            </Form>
          </Modal>
          <Modal
            title="Customer Dashboard"
            open={isDashboardOpen}
            onCancel={handleCloseDashboard}
            footer={null}
            destroyOnHidden
          >
            {dashboardLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spin />
              </div>
            ) : (
              <div className="space-y-4">
                {dashboardError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
                    {dashboardError}
                  </div>
                )}

                <div>
                  <div className="text-xs text-neutral-500">Customer</div>
                  <div className="font-medium">
                    {selectedCustomer?.name ?? "—"} ({selectedCustomer?.externalId ??
                      selectedCustomer?.userLoginId ??
                      selectedCustomer?._id ??
                      "—"}
                    )
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 items-end">
                  <div>
                    <div className="mb-1 text-xs text-neutral-500">Parent Category</div>
                    <Select
                      className="w-full"
                      placeholder="Parent category"
                      value={selectedParentId}
                      onChange={(value) => setSelectedParentId(value)}
                      options={[
                        { value: "Total", label: "Total" },
                        ...parentCategories.map((p) => ({
                          value: (p.name ?? p._id) as string,
                          label: (p.name ?? p._id) as string,
                        })),
                      ]}
                    />
                  </div>
                  {dashboardData && (
                    <div>
                      <div className="mb-1 text-xs text-neutral-500">Last Updated At</div>
                      <div className="font-semibold">
                        {dashboardData.lastUpdatedAt
                          ? new Date(dashboardData.lastUpdatedAt).toLocaleString()
                          : "—"}
                      </div>
                    </div>
                  )}
                </div>

                {dashboardData ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <div className="text-xs text-neutral-500">Current Outstanding</div>
                      <div className="font-semibold">
                        {formatNumberUS2(dashboardData.currentOutStanding)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">30 Days Outstanding</div>
                      <div className="font-semibold">
                        {formatNumberUS2(dashboardData.thirtyDaysOutStanding)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">Credit Limit</div>
                      <div className="font-semibold">{formatNumberUS2(dashboardData.creditLimit)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">Target</div>
                      <div className="font-semibold">{formatNumberUS2(dashboardData.targetTotal)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">FTD</div>
                      <div className="font-semibold">{formatNumberUS2(dashboardData.ftdTotal)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">Achieve</div>
                      <div className="font-semibold">{formatNumberUS2(dashboardData.achieveTotal)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">Balance To Do</div>
                      <div className="font-semibold">
                        {formatNumberUS2(
                          Number(dashboardData.targetTotal ?? 0) -
                            Number(dashboardData.achieveTotal ?? 0),
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">% Achieved</div>
                      <div className="font-semibold">
                        {Number(dashboardData.targetTotal ?? 0) > 0
                          ? formatPercentUS2(
                              (Number(dashboardData.achieveTotal ?? 0) /
                                Number(dashboardData.targetTotal ?? 0)) *
                              100,
                            )
                          : "0.00%"}
                      </div>
                    </div>
                  </div>
                ) : !dashboardError ? (
                  <div className="text-sm text-neutral-500">No dashboard data available.</div>
                ) : null}
              </div>
            )}
          </Modal>
        </div>
      </CustomersLayout>
    </RouteGuard>
  );
}
