"use client";

import { useState } from "react";
import { Modal, Select, Spin, Form, Input, App, DatePicker, Button } from "antd";
import Script from "next/script";
import { RouteGuard } from "@/core/components/RouteGuard";
import { ExecutivesLayout } from "@/features/executives/components/ExecutivesLayout";
import { ExecutiveListFilters } from "@/features/executives/components/ExecutiveListFilters";
import { ExecutiveListTable } from "@/features/executives/components/ExecutiveListTable";
import { RoutesMap } from "@/features/executives/components/RoutesMap";
import { EXECUTIVE_USER_TYPE_CREATE_OPTIONS } from "@/features/executives/constants/executiveUserTypes";
import { useExecutiveList } from "@/features/executives/hooks/useExecutiveList";
import { UserCreateModal } from "@/features/shared/components/UserCreateModal";
import { updateUserStatus as updateUserStatusApi } from "@/features/shared/services/user.service";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import {
  updateCustomer as updateCustomerApi,
  deleteCustomer as deleteCustomerApi,
  resetCustomerPassword as resetCustomerPasswordApi,
} from "@/features/customers/services/customer.service";
import {
  getExecutiveDashboard,
  getParentCategories,
  type ExecutiveDashboardItem,
  type ExecutiveListItem,
  type ParentCategory,
  getRoutes,
  type RoutePoint,
  getExecutiveAttendanceTotals,
  getExecutiveAttendanceByMonth,
  type SmAttendanceTotal,
  type SmAttendanceByDay,
} from "@/features/executives/services/executive.service";
import dayjs from "dayjs";
import { formatNumberUS2, formatPercentUS2 } from "@/shared/utils/numberFormat";

function getTargetForCategory(data: ExecutiveDashboardItem | null, categoryId: string): number {
  if (!data) return 0;
  if (categoryId === "Total") return Number(data.targetTotal ?? 0);
  const v = data[`target${categoryId}`];
  return typeof v === "number" ? v : Number(v ?? 0);
}

function getAchieveForCategory(data: ExecutiveDashboardItem | null, categoryId: string): number {
  if (!data) return 0;
  if (categoryId === "Total") return Number(data.achieveTotal ?? 0);
  const v = data[`achieve${categoryId}`];
  return typeof v === "number" ? v : Number(v ?? 0);
}

function getFtdForCategory(data: ExecutiveDashboardItem | null, categoryId: string): number {
  if (!data || categoryId === "Total") return Number(data?.ftdTotal ?? 0);
  const v = data[`ftd${categoryId}`];
  return typeof v === "number" ? v : Number(v ?? 0);
}

function getLmtdForCategory(data: ExecutiveDashboardItem | null, categoryId: string): number {
  if (!data || categoryId === "Total") return Number(data?.lmtdTotal ?? 0);
  const v = data[`lmtd${categoryId}`];
  return typeof v === "number" ? v : Number(v ?? 0);
}

function getLymtdForCategory(data: ExecutiveDashboardItem | null, categoryId: string): number {
  if (!data || categoryId === "Total") return Number(data?.lymtdTotal ?? 0);
  const v = data[`lymtd${categoryId}`];
  return typeof v === "number" ? v : Number(v ?? 0);
}

export default function ExecutivesPage() {
  const {
    list,
    loading,
    error,
    total,
    page,
    pageSize,
    search,
    province,
    userType,
    provinces,
    setPage,
    setPageSize,
    setSearch,
    setProvince,
    setUserType,
    pageSizeOptions,
    refetch,
  } = useExecutiveList();

  const [isAddExecutiveOpen, setIsAddExecutiveOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [selectedExecutive, setSelectedExecutive] = useState<ExecutiveListItem | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<ExecutiveDashboardItem | null>(null);
  const [parentCategories, setParentCategories] = useState<ParentCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("Total");
  const [isEditExecutiveOpen, setIsEditExecutiveOpen] = useState(false);
  const [editingExecutive, setEditingExecutive] = useState<ExecutiveListItem | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [form] = Form.useForm();

  const [isRoutesOpen, setIsRoutesOpen] = useState(false);
  const [routesExecutive, setRoutesExecutive] = useState<ExecutiveListItem | null>(null);
  const [routesDate, setRoutesDate] = useState<string>(dayjs().format("YYYY-MM-DD"));
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesError, setRoutesError] = useState<string | null>(null);
  const [routesCoords, setRoutesCoords] = useState<RoutePoint[]>([]);

  const [isAttendanceCountsOpen, setIsAttendanceCountsOpen] = useState(false);
  const [attendanceCounts, setAttendanceCounts] = useState<SmAttendanceTotal[]>([]);
  const [attendanceCountsLoading, setAttendanceCountsLoading] = useState(false);
  const [attendanceCountsError, setAttendanceCountsError] = useState<string | null>(null);

  const [isAttendanceDetailOpen, setIsAttendanceDetailOpen] = useState(false);
  const [attendanceDetails, setAttendanceDetails] = useState<SmAttendanceByDay[]>([]);
  const [attendanceDetailsLoading, setAttendanceDetailsLoading] = useState(false);
  const [attendanceDetailsError, setAttendanceDetailsError] = useState<string | null>(null);
  const [attendanceMonth, setAttendanceMonth] = useState<string>("");

  const [statusConfirmExecutive, setStatusConfirmExecutive] = useState<ExecutiveListItem | null>(null);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);

  const { user } = useAuth();
  const { modal } = App.useApp();
  const canManageExecutives = user?.userType === "ADMINHO";
  const warehouseList = Array.isArray(user?.associatedStore) ? user!.associatedStore : [];

  const handleCloseDashboard = () => {
    setIsDashboardOpen(false);
    setSelectedExecutive(null);
    setDashboardData(null);
    setParentCategories([]);
    setDashboardError(null);
    setSelectedCategoryId("Total");
  };

  const handleOpenAddExecutive = () => {
    setIsAddExecutiveOpen(true);
  };

  const handleCloseAddExecutive = () => {
    setIsAddExecutiveOpen(false);
  };

  const handleOpenEditExecutive = (executive: ExecutiveListItem) => {
    setEditingExecutive(executive);
    setIsEditExecutiveOpen(true);
    form.setFieldsValue({
      name: executive.name,
      province: executive.province ?? "",
      userType: (executive.userType ?? "SALESMAN") as string,
      associatedStore: executive.associatedStore ?? [],
    });
  };

  const handleCloseEditExecutive = () => {
    setIsEditExecutiveOpen(false);
    setEditingExecutive(null);
    form.resetFields();
  };

  const handleSubmitEditExecutive = async (values: {
    name: string;
    province: string;
    userType: string;
    associatedStore?: string[];
  }) => {
    if (!editingExecutive) return;
    setEditLoading(true);
    try {
      const payload = {
        externalId: (editingExecutive.externalId ?? editingExecutive.userLoginId ?? "") as string,
        userId: editingExecutive._id,
        name: values.name,
        province: values.province,
        associatedStore: values.associatedStore ?? [],
        userType: values.userType || (editingExecutive.userType as string) || "SALESMAN",
        lastUpdatedAt: Date.now(),
      };
      const res = await updateCustomerApi(payload);
      toastService.success(res?.message ?? "Executive updated successfully");
      handleCloseEditExecutive();
      refetch();
    } catch (err) {
      console.error("Update executive failed", err);
    } finally {
      setEditLoading(false);
    }
  };

  const handleResetExecutivePassword = (executive: ExecutiveListItem) => {
    if (!canManageExecutives) return;
    modal.confirm({
      title: "Reset password?",
      content: `Password for ${executive.name} will be reset to the default value.`,
      okText: "Reset",
      okType: "primary",
      onOk: async () => {
        try {
          await resetCustomerPasswordApi(executive._id);
          toastService.success("Password reset to default successfully");
        } catch (err) {
          console.error("Reset executive password failed", err);
        }
      },
    });
  };

  const handleDeleteExecutive = (executive: ExecutiveListItem) => {
    if (!canManageExecutives) return;
    modal.confirm({
      title: "Delete executive?",
      content: `Are you sure you want to delete ${executive.name} (${executive.externalId ?? executive.userLoginId ?? executive._id})?`,
      okText: "Delete",
      okType: "danger",
      onOk: async () => {
        try {
          await deleteCustomerApi(executive._id);
          toastService.success("Executive deleted successfully");
          refetch();
        } catch (err) {
          console.error("Delete executive failed", err);
        }
      },
    });
  };

  const handleOpenStatusConfirm = (executive: ExecutiveListItem) => {
    if (!canManageExecutives) return;
    setStatusConfirmExecutive(executive);
  };

  const handleCloseStatusConfirm = () => {
    if (statusUpdateLoading) return;
    setStatusConfirmExecutive(null);
  };

  const handleConfirmStatusUpdate = async () => {
    const ex = statusConfirmExecutive;
    if (!ex) return;

    const externalId = String(ex.externalId ?? ex.userLoginId ?? "").trim();
    const userLoginId = String(ex.userLoginId ?? ex.externalId ?? "").trim();
    if (!externalId || !userLoginId) {
      toastService.error("Missing external ID or user login ID for this user.");
      return;
    }
    const userType = String(ex.userType ?? "").trim();
    if (!userType) {
      toastService.error("Missing user type for this user.");
      return;
    }

    const currentlyActive = ex.isActive !== false;
    setStatusUpdateLoading(true);
    try {
      const res = await updateUserStatusApi({
        externalId,
        userLoginId,
        userType,
        isActive: !currentlyActive,
      });
      toastService.success(res?.message ?? "Status updated successfully");
      setStatusConfirmExecutive(null);
      refetch();
    } catch (err) {
      console.error("Update executive status failed", err);
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const fetchRoutes = async (executive: ExecutiveListItem, date: string) => {
    const externalId = (executive.externalId ?? executive.userLoginId ?? executive._id) as string;
    setRoutesLoading(true);
    setRoutesError(null);
    setRoutesCoords([]);
    try {
      const res = await getRoutes(externalId, date);
      const first = res.body?.[0];
      const byDate = (first?.routes as Record<string, RoutePoint[]> | undefined)?.[date];
      const coords = byDate ?? [];
      if (!coords.length) {
        setRoutesError("Routes not available");
      }
      setRoutesCoords(coords as RoutePoint[]);
    } catch (err) {
      console.error("Failed to fetch routes", err);
      setRoutesError("Failed to load routes");
    } finally {
      setRoutesLoading(false);
    }
  };

  const handleOpenRoutes = (executive: ExecutiveListItem) => {
    const today = dayjs().format("YYYY-MM-DD");
    setRoutesExecutive(executive);
    setRoutesDate(today);
    setIsRoutesOpen(true);
    fetchRoutes(executive, today);
  };

  const handleCloseRoutes = () => {
    setIsRoutesOpen(false);
    setRoutesExecutive(null);
    setRoutesCoords([]);
    setRoutesError(null);
  };

  const handleChangeRoutesDate = (value: dayjs.Dayjs | null) => {
    if (!routesExecutive) return;
    const dateStr = (value ?? dayjs()).format("YYYY-MM-DD");
    setRoutesDate(dateStr);
    fetchRoutes(routesExecutive, dateStr);
  };

  const handleOpenAttendance = async (executive: ExecutiveListItem) => {
    const externalId = (executive.externalId ?? executive.userLoginId ?? executive._id) as string;
    setSelectedExecutive(executive);
    setIsAttendanceCountsOpen(true);
    setAttendanceCounts([]);
    setAttendanceCountsError(null);
    setAttendanceCountsLoading(true);
    try {
      const res = await getExecutiveAttendanceTotals(externalId);
      const list = res.body?.attendance ?? [];
      setAttendanceCounts(list);
      if (!list.length) {
        setAttendanceCountsError("No attendance data available.");
      }
    } catch (err) {
      console.error("Failed to fetch attendance totals", err);
      setAttendanceCountsError("Failed to load attendance counts.");
    } finally {
      setAttendanceCountsLoading(false);
    }
  };

  const handleCloseAttendanceCounts = () => {
    setIsAttendanceCountsOpen(false);
    setAttendanceCounts([]);
    setAttendanceCountsError(null);
  };

  const handleOpenAttendanceDetails = async (month: string) => {
    if (!selectedExecutive) return;
    const externalId = (selectedExecutive.externalId ??
      selectedExecutive.userLoginId ??
      selectedExecutive._id) as string;
    setAttendanceMonth(month);
    setIsAttendanceDetailOpen(true);
    setAttendanceDetails([]);
    setAttendanceDetailsError(null);
    setAttendanceDetailsLoading(true);
    try {
      const res = await getExecutiveAttendanceByMonth(externalId, month);
      const byMonth = res.body?.attendance?.[month] ?? [];
      const formatted = byMonth.map((item) => {
        const punchIn =
          item.punchInTime != null
            ? dayjs(item.punchInTime).format("HH:mm")
            : "";
        const punchOut =
          item.punchOutTime != null
            ? dayjs(item.punchOutTime).format("HH:mm")
            : "NA";
        return {
          ...item,
          punchInTime: punchIn,
          punchOutTime: punchOut,
        };
      });
      setAttendanceDetails(formatted);
      if (!formatted.length) {
        setAttendanceDetailsError("No attendance details available for this month.");
      }
    } catch (err) {
      console.error("Failed to fetch attendance details", err);
      setAttendanceDetailsError("Failed to load attendance details.");
    } finally {
      setAttendanceDetailsLoading(false);
    }
  };

  const handleCloseAttendanceDetails = () => {
    setIsAttendanceDetailOpen(false);
    setAttendanceDetails([]);
    setAttendanceDetailsError(null);
    setAttendanceMonth("");
  };

  const handleOpenDashboard = async (executive: ExecutiveListItem) => {
    setSelectedExecutive(executive);
    setIsDashboardOpen(true);
    setDashboardLoading(true);
    setDashboardError(null);
    setDashboardData(null);
    setParentCategories([]);
    setSelectedCategoryId("Total");

    const externalId = executive.externalId ?? executive.userLoginId ?? executive._id;

    try {
      const [dashboardRes, parentRes] = await Promise.all([
        getExecutiveDashboard(String(externalId)),
        getParentCategories(),
      ]);

      const item = dashboardRes.body?.[0] ?? null;
      setDashboardData(item);

      const parents = parentRes.body ?? [];
      setParentCategories(parents);
    } catch (err) {
      console.error("Failed to fetch executive dashboard data", err);
      setDashboardError("Failed to load dashboard data. Please try again.");
    } finally {
      setDashboardLoading(false);
    }
  };

  const target = getTargetForCategory(dashboardData, selectedCategoryId);
  const achieve = getAchieveForCategory(dashboardData, selectedCategoryId);
  const ftd = getFtdForCategory(dashboardData, selectedCategoryId);
  const lmtd = getLmtdForCategory(dashboardData, selectedCategoryId);
  const lymtd = getLymtdForCategory(dashboardData, selectedCategoryId);
  const balanceToDo = target - achieve;
  const pctAchieved =
    target > 0 ? formatPercentUS2((achieve / target) * 100) : "0.00%";
  const pctGrowthLmtd =
    lmtd > 0 ? formatPercentUS2(((achieve - lmtd) / lmtd) * 100) : null;
  const pctGrowthLymtd =
    lymtd > 0 ? formatPercentUS2(((achieve - lymtd) / lymtd) * 100) : null;

  const totalOutstanding = dashboardData?.currentOutStanding;
  const thirtyDaysOutstanding = dashboardData?.thirtyDaysOutStanding;
  const creditLimitNum =
    dashboardData?.creditLimit != null
      ? Number(dashboardData.creditLimit)
      : 0;
  const outstandingNum =
    totalOutstanding != null ? Number(totalOutstanding) : 0;
  const totalCreditLimitDisplay =
    creditLimitNum > 0 ? formatNumberUS2(creditLimitNum) : "NA";
  const availableCreditLimitDisplay =
    creditLimitNum > 0
      ? formatNumberUS2(creditLimitNum - outstandingNum)
      : "NA";

  function formatNum(n: number): string {
    return formatNumberUS2(n);
  }

  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}`}
        strategy="afterInteractive"
      />
      <RouteGuard>
        <ExecutivesLayout>
        <div className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}
          <ExecutiveListFilters
            search={search}
            onSearchChange={setSearch}
            province={province}
            onProvinceChange={setProvince}
            userType={userType}
            onUserTypeChange={setUserType}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            pageSizeOptions={pageSizeOptions}
            provinces={provinces}
            onAddExecutive={handleOpenAddExecutive}
          />
          <ExecutiveListTable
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
            onEditExecutive={handleOpenEditExecutive}
            onResetPassword={handleResetExecutivePassword}
            onDeleteExecutive={handleDeleteExecutive}
            onViewRoutes={handleOpenRoutes}
            onViewAttendance={handleOpenAttendance}
            onToggleActiveStatus={handleOpenStatusConfirm}
            showActions={canManageExecutives}
          />
          <Modal
            title="Update Status"
            open={!!statusConfirmExecutive}
            onCancel={handleCloseStatusConfirm}
            footer={[
              <Button key="no" onClick={handleCloseStatusConfirm} disabled={statusUpdateLoading}>
                No
              </Button>,
              <Button
                key="yes"
                type="primary"
                loading={statusUpdateLoading}
                onClick={() => void handleConfirmStatusUpdate()}
              >
                Yes
              </Button>,
            ]}
            destroyOnHidden
          >
            <p className="pt-2 text-sm">
              Are you sure you want to{" "}
              <strong>
                {statusConfirmExecutive
                  ? `${statusConfirmExecutive.isActive !== false ? "IN-ACTIVE" : "ACTIVE"}?`
                  : ""}
              </strong>
            </p>
          </Modal>
        </div>
        <UserCreateModal
          open={isAddExecutiveOpen}
          onClose={handleCloseAddExecutive}
          provinces={provinces}
          defaultUserType="SALESMAN"
          onSuccess={refetch}
        />
        <Modal
          title="Attendance Counts"
          open={isAttendanceCountsOpen}
          onCancel={handleCloseAttendanceCounts}
          footer={null}
          destroyOnHidden
        >
          {attendanceCountsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Spin />
            </div>
          ) : (
            <div className="space-y-4">
              {attendanceCountsError && (
                <div className="text-sm text-neutral-500">{attendanceCountsError}</div>
              )}
              {selectedExecutive && (
                <div className="flex justify-between text-sm">
                  <div>
                    <span className="font-semibold">Name: </span>
                    <span>{selectedExecutive.name}</span>
                  </div>
                  <div>
                    <span className="font-semibold">ExternalId: </span>
                    <span>
                      {selectedExecutive.externalId ??
                        selectedExecutive.userLoginId ??
                        selectedExecutive._id}
                    </span>
                  </div>
                </div>
              )}
              {attendanceCounts.length > 0 ? (
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-6">Month</th>
                      <th className="text-left py-2">Total Attendance</th>
                      <th className="text-left py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceCounts.map((item, idx) => {
                      const monthValue = item.month;
                      const monthStr =
                        typeof monthValue === "string" || typeof monthValue === "number"
                          ? dayjs(monthValue).format("MMMM YYYY")
                          : dayjs(monthValue).format("MMMM YYYY");
                      const monthKey =
                        typeof monthValue === "string" ? monthValue : String(monthValue);
                      return (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="py-2 pr-6">{monthStr}</td>
                          <td className="py-2">{formatNumberUS2(item.totalCounts)}</td>
                          <td className="py-2">
                            <Button
                              type="default"
                              size="small"
                              onClick={() => handleOpenAttendanceDetails(monthKey)}
                            >
                              VIEW
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : !attendanceCountsError ? (
                <div className="text-sm text-neutral-500">No data available.</div>
              ) : null}
            </div>
          )}
        </Modal>
        <Modal
          title="Attendance Details"
          open={isAttendanceDetailOpen}
          onCancel={handleCloseAttendanceDetails}
          footer={null}
          destroyOnHidden
        >
          {attendanceDetailsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Spin />
            </div>
          ) : (
            <div className="space-y-4">
              {attendanceDetailsError && (
                <div className="text-sm text-neutral-500">{attendanceDetailsError}</div>
              )}
              {selectedExecutive && (
                <div className="flex justify-between text-sm">
                  <div>
                    <span className="font-semibold">Name: </span>
                    <span>{selectedExecutive.name}</span>
                  </div>
                  <div>
                    <span className="font-semibold">ExternalId: </span>
                    <span>
                      {selectedExecutive.externalId ??
                        selectedExecutive.userLoginId ??
                        selectedExecutive._id}
                    </span>
                  </div>
                </div>
              )}
              {attendanceMonth && (
                <div className="text-sm">
                  <span className="font-semibold">Month: </span>
                  <span>{dayjs(attendanceMonth).format("MMMM YYYY")}</span>
                </div>
              )}
              {attendanceDetails.length > 0 ? (
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-6">Date</th>
                      <th className="text-left py-2">PunchInTime</th>
                      <th className="text-left py-2">PunchOutTime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceDetails.map((item, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-2">{String(item.date)}</td>
                        <td className="py-2">{String(item.punchInTime ?? "")}</td>
                        <td className="py-2">{String(item.punchOutTime ?? "")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : !attendanceDetailsError ? (
                <div className="text-sm text-neutral-500">No data available.</div>
              ) : null}
            </div>
          )}
        </Modal>
        <Modal
          title="Edit Executive"
          open={isEditExecutiveOpen}
          onCancel={handleCloseEditExecutive}
          onOk={() => form.submit()}
          okText="Save"
          confirmLoading={editLoading}
          destroyOnHidden
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmitEditExecutive}
            autoComplete="off"
          >
            <Form.Item
              label="Name"
              name="name"
              rules={[{ required: true, message: "Name is required" }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Province"
              name="province"
              rules={[{ required: true, message: "Province is required" }]}
            >
              <Select
                placeholder="Select province"
                options={provinces
                  .map((p) => p.province ?? p.name ?? p._id)
                  .filter((p): p is string => !!p)
                  .map((value) => ({ value, label: value }))}
              />
            </Form.Item>

            <Form.Item
              label="User Type"
              name="userType"
              rules={[{ required: true, message: "User type is required" }]}
            >
              <Select placeholder="Select user type" options={EXECUTIVE_USER_TYPE_CREATE_OPTIONS} />
            </Form.Item>

            <Form.Item
              label="Associated Warehouse"
              name="associatedStore"
            >
              <Select
                mode="multiple"
                placeholder="Choose Warehouse"
                options={warehouseList.map((w) => ({ value: w, label: w }))}
              />
            </Form.Item>
          </Form>
        </Modal>
        <Modal
          title="Executive Dashboard"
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
                <div className="text-xs text-neutral-500">Executive</div>
                <div className="font-medium">
                  {selectedExecutive?.name ?? "—"} (
                  {selectedExecutive?.externalId ??
                    selectedExecutive?.userLoginId ??
                    selectedExecutive?._id ??
                    "—"}
                  )
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 items-end">
                <div>
                  <div className="mb-1 text-xs text-neutral-500">Category</div>
                  <Select
                    className="w-full"
                    placeholder="Category"
                    value={selectedCategoryId}
                    onChange={(value) => setSelectedCategoryId(value)}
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
                <div className="space-y-6">
                  <section>
                    <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
                      Target vs Achievement
                    </h3>
                    <div className="mb-3 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800/50">
                      <div className="text-xs text-neutral-500">FTD</div>
                      <div className="text-xl font-semibold">{formatNum(ftd)}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">Target (TGT)</div>
                        <div className="font-semibold">{formatNum(target)}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">MTD Achieved</div>
                        <div className="font-semibold">{formatNum(achieve)}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">Balance To Do</div>
                        <div className="font-semibold">{formatNum(balanceToDo)}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">% Achieved</div>
                        <div className="font-semibold">{pctAchieved}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">LMTD Achieved</div>
                        <div className="font-semibold">{formatNum(lmtd)}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">% Growth over LMTD</div>
                        <div className="font-semibold">
                          {pctGrowthLmtd != null ? pctGrowthLmtd : "N/A"}
                        </div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">LYMTD Achieved</div>
                        <div className="font-semibold">{formatNum(lymtd)}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">% Growth over LYMTD</div>
                        <div className="font-semibold">
                          {pctGrowthLymtd != null ? pctGrowthLymtd : "N/A"}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
                      Outstanding
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4">
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">Total Outstanding</div>
                        <div className="font-semibold">
                          {totalOutstanding != null
                            ? typeof totalOutstanding === "number"
                              ? formatNum(totalOutstanding)
                              : formatNumberUS2(totalOutstanding)
                            : "—"}
                        </div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">&gt; 21 Days Outstanding</div>
                        <div className="font-semibold">
                          {thirtyDaysOutstanding != null
                            ? typeof thirtyDaysOutstanding === "number"
                              ? formatNum(thirtyDaysOutstanding)
                              : formatNumberUS2(thirtyDaysOutstanding)
                            : "—"}
                        </div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">Total Credit Limit</div>
                        <div className="font-semibold">{totalCreditLimitDisplay}</div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900">
                        <div className="text-xs text-neutral-500">Available Credit Limit</div>
                        <div className="font-semibold">{availableCreditLimitDisplay}</div>
                      </div>
                    </div>
                  </section>
                </div>
              ) : !dashboardError ? (
                <div className="text-sm text-neutral-500">No dashboard data available.</div>
              ) : null}
            </div>
          )}
        </Modal>
        <Modal
          title="Routes"
          open={isRoutesOpen}
          onCancel={handleCloseRoutes}
          footer={null}
          destroyOnHidden
          width={900}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-neutral-500">Executive</div>
              <div className="font-medium">
                {routesExecutive?.name ?? "—"} (
                {routesExecutive?.externalId ??
                  routesExecutive?.userLoginId ??
                  routesExecutive?._id ??
                  "—"}
                )
              </div>
            </div>
            <div>
              <DatePicker
                value={dayjs(routesDate)}
                onChange={handleChangeRoutesDate}
                format="YYYY-MM-DD"
                disabledDate={(current) => current && current > dayjs().endOf("day")}
              />
            </div>
          </div>
          {routesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Spin />
            </div>
          ) : routesError ? (
            <div className="text-center text-sm text-neutral-500 py-8">
              {routesError}
            </div>
          ) : routesCoords.length === 0 ? (
            <div className="text-center text-sm text-neutral-500 py-8">
              Routes not available
            </div>
          ) : (
            <div className="h-[480px] w-full rounded-lg border border-neutral-200 overflow-hidden">
              <RoutesMap coords={routesCoords} />
            </div>
          )}
        </Modal>
        </ExecutivesLayout>
      </RouteGuard>
    </>
  );
}
