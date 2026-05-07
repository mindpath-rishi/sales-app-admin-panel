"use client";

import { useEffect, useState } from "react";
import { Button, Card, Col, Input, Modal, Row, Space, Typography } from "antd";
import { toastService } from "@/core/services/toast.service";
import {
  createCustomerInvoiceAgainstOrder,
  createCustomerPendingInvoice,
  createCustomerStatements,
  createNewCustomerInMongo,
  createNewProductInMongo,
  getOutstandingVerificationCounts,
  mapSalesmanToSm,
  orderDeleteErpMongo,
  OutstandingCounts,
  pushMilkCollectionDataInErp,
  startOutstandingDrive,
  stopOutstandingDrive,
  storeInProgressOrderInErp,
  updateAssociatedSMListToMongo,
  updateBanks,
  updateCustomerCategory,
  updateCustomerInMongo,
  updateCustomerPerformance,
  updateFocusedPackReport,
  updateInvoiceOrderGap,
  updateNonUserDashboardData,
  updateOrderStatusToBilled,
  updateParentIdInUserDoc,
  updateProductInMongo,
  updateSkuPerformance,
  updateTgtVsAchieve,
  updateUserDashboardData,
  updateVanPerformance,
} from "@/features/schedulers/services/schedulers.service";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

export function SchedulersPageContent() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [deleteOrderNumber, setDeleteOrderNumber] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"START" | "STOP" | null>(null);
  const [outstandingCounts, setOutstandingCounts] =
    useState<OutstandingCounts | null>(null);
  const [isDriveRunning, setIsDriveRunning] = useState(false);

  const { Title, Text } = Typography;

  useEffect(() => {
    const run = async () => {
      try {
        const res = await getOutstandingVerificationCounts();
        if (res?.status === 200 && res.body) {
          setOutstandingCounts(res.body);
          // Match Angular behavior (it flips true when counts are fetched successfully).
          setIsDriveRunning(true);
        }
      } catch (err: any) {
        console.error("Failed to fetch outstanding verification counts", err);
        const message =
          err?.error?.message ??
          err?.message ??
          "Failed to load outstanding counts";
        toastService.error(message);
      }
    };
    run();
  }, []);

  const handleAction = async (key: string, fn: () => Promise<unknown>) => {
    try {
      setLoadingKey(key);
      await fn();
      toastService.success("Scheduler triggered successfully");
    } catch (err: any) {
      console.error(`Scheduler ${key} failed`, err);
      const message =
        err?.error?.message ?? err?.message ?? "Error while running scheduler";
      toastService.error(message);
    } finally {
      setLoadingKey((prev) => (prev === key ? null : prev));
    }
  };

  const openDeleteModal = () => {
    if (!deleteOrderNumber.trim()) {
      toastService.error("Order ID is required");
      return;
    }
    setDeleteModalOpen(true);
  };

  const confirmDeleteOrder = async () => {
    await handleAction("orderDelete", () =>
      orderDeleteErpMongo(deleteOrderNumber.trim()),
    );
    setDeleteModalOpen(false);
    setDeleteOrderNumber("");
  };

  const openOutstandingModal = (type: "START" | "STOP") => {
    setModalType(type);
    setConfirmationModalOpen(true);
  };

  const handleOutstandingProceed = async () => {
    if (!modalType) return;
    if (modalType === "START") {
      await handleAction("startOutstanding", () => startOutstandingDrive());
      setIsDriveRunning(true);
      setTimeout(() => {
        getOutstandingVerificationCounts()
          .then((res) => {
            if (res?.status === 200 && res.body) setOutstandingCounts(res.body);
          })
          .catch((err) =>
            console.error("Failed to refresh outstanding counts", err),
          );
      }, 2000);
    } else {
      await handleAction("stopOutstanding", () => stopOutstandingDrive());
      setIsDriveRunning(false);
      setTimeout(() => {
        getOutstandingVerificationCounts()
          .then((res) => {
            if (res?.status === 200 && res.body) setOutstandingCounts(res.body);
          })
          .catch((err) =>
            console.error("Failed to refresh outstanding counts", err),
          );
      }, 2000);
    }
    setConfirmationModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card
            title="App Data Schedulers"
            variant="outlined"
            className="border-[var(--border)] bg-[var(--surface)]"
          >
            <Space direction="vertical" className="w-full" size="middle">
              <Button
                block
                type="default"
                loading={loadingKey === "createProduct"}
                onClick={() =>
                  handleAction("createProduct", createNewProductInMongo)
                }
              >
                Create Product in App
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateProduct"}
                onClick={() =>
                  handleAction("updateProduct", updateProductInMongo)
                }
              >
                Update Product
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "createCustomer"}
                onClick={() =>
                  handleAction("createCustomer", createNewCustomerInMongo)
                }
              >
                Create Customer in App
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateCustomer"}
                onClick={() =>
                  handleAction("updateCustomer", updateCustomerInMongo)
                }
              >
                Update Customer
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateParent"}
                onClick={() =>
                  handleAction("updateParent", updateParentIdInUserDoc)
                }
              >
                Update User Parent Id in App
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateUserDashboard"}
                onClick={() =>
                  handleAction("updateUserDashboard", updateUserDashboardData)
                }
              >
                Update Customer Dashboard
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateNonUserDashboard"}
                onClick={() =>
                  handleAction(
                    "updateNonUserDashboard",
                    updateNonUserDashboardData,
                  )
                }
              >
                Update Executive Dashboard
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateSalesTree"}
                onClick={() =>
                  handleAction("updateSalesTree", updateAssociatedSMListToMongo)
                }
              >
                Update Sales Tree
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "mapCategoryToSm"}
                onClick={() =>
                  handleAction("mapCategoryToSm", updateCustomerCategory)
                }
              >
                Map Category To SM
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateBanks"}
                onClick={() => handleAction("updateBanks", updateBanks)}
              >
                Update Bank & Code
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "mapSalesmanToSm"}
                onClick={() =>
                  handleAction("mapSalesmanToSm", mapSalesmanToSm)
                }
              >
                Map Salesman To SM
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "createStatements"}
                onClick={() =>
                  handleAction("createStatements", createCustomerStatements)
                }
              >
                Create Customer Statements
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "createPendingInvoice"}
                onClick={() =>
                  handleAction(
                    "createPendingInvoice",
                    createCustomerPendingInvoice,
                  )
                }
              >
                Create Customer Pending Invoice
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="ERP / Outstanding Schedulers"
            variant="outlined"
            className="border-[var(--border)] bg-[var(--surface)]"
          >
            <Space direction="vertical" className="w-full" size="middle">
              <Button
                block
                type="default"
                loading={loadingKey === "storeInProgress"}
                onClick={() =>
                  handleAction("storeInProgress", storeInProgressOrderInErp)
                }
              >
                Store In-Progress Order
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateStatusBilled"}
                onClick={() =>
                  handleAction("updateStatusBilled", updateOrderStatusToBilled)
                }
              >
                Update Status To Billed
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateInvoiceGap"}
                onClick={() =>
                  handleAction("updateInvoiceGap", updateInvoiceOrderGap)
                }
              >
                Update INVOICE ORDER GAP
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateCustomerPerf"}
                onClick={() =>
                  handleAction("updateCustomerPerf", updateCustomerPerformance)
                }
              >
                Update CUSTOMER PERFORMANCE
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateSkuPerf"}
                onClick={() =>
                  handleAction("updateSkuPerf", updateSkuPerformance)
                }
              >
                Update SKU PERFORMANCE
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateVanPerf"}
                onClick={() =>
                  handleAction("updateVanPerf", updateVanPerformance)
                }
              >
                Update VAN PERFORMANCE
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "invoiceAgainstOrder"}
                onClick={() =>
                  handleAction(
                    "invoiceAgainstOrder",
                    createCustomerInvoiceAgainstOrder,
                  )
                }
              >
                Update Invoice against Order
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateFocusedPack"}
                onClick={() =>
                  handleAction("updateFocusedPack", updateFocusedPackReport)
                }
              >
                Update FOCUSED PACK
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "updateTgtVsAchieve"}
                onClick={() =>
                  handleAction("updateTgtVsAchieve", updateTgtVsAchieve)
                }
              >
                Update Target Vs Achievement Report
              </Button>
              <Button
                block
                type="default"
                loading={loadingKey === "pushMilkCollection"}
                onClick={() =>
                  handleAction(
                    "pushMilkCollection",
                    pushMilkCollectionDataInErp,
                  )
                }
              >
                Push Milk Collection Data in ERP
              </Button>

              <div className="mt-4 space-y-2">
                <Title level={5}>Delete Order</Title>
                <Input
                  placeholder="Enter Order No."
                  value={deleteOrderNumber}
                  onChange={(e) => setDeleteOrderNumber(e.target.value)}
                />
                <Button
                  block
                  danger
                  type="primary"
                  disabled={!deleteOrderNumber.trim()}
                  onClick={openDeleteModal}
                >
                  Delete Order
                </Button>
              </div>

              <div className="mt-6 space-y-2">
                <Title level={5}>Outstanding Drive</Title>
                <Space direction="vertical" className="w-full">
                  <Button
                    block
                    type="primary"
                    disabled={isDriveRunning}
                    onClick={() => openOutstandingModal("START")}
                  >
                    Start Outstanding Drive
                  </Button>
                  <Button
                    block
                    type="default"
                    disabled={!isDriveRunning}
                    onClick={() => openOutstandingModal("STOP")}
                  >
                    Stop Outstanding Drive
                  </Button>
                </Space>
                {outstandingCounts && (
                  <div className="mt-2 text-sm text-[var(--text-secondary)]">
                    <div>
                      Pending: <strong>{formatNumberUS2(outstandingCounts.pendingCount)}</strong>
                    </div>
                    <div>
                      Verified:{" "}
                      <strong>{formatNumberUS2(outstandingCounts.verifiedCount)}</strong>
                    </div>
                    <div>
                      Closed: <strong>{formatNumberUS2(outstandingCounts.closedCount)}</strong>
                    </div>
                    <div>
                      Legal: <strong>{formatNumberUS2(outstandingCounts.legalCount)}</strong>
                    </div>
                  </div>
                )}
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Modal
        title="Delete Order"
        open={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        onOk={confirmDeleteOrder}
        okText="Delete"
        okButtonProps={{ danger: true, disabled: !deleteOrderNumber.trim() }}
        destroyOnHidden
      >
        <p>
          Are you sure you want to delete order ID:{" "}
          <strong>{deleteOrderNumber || "—"}</strong>?
        </p>
        <Text type="secondary">
          This action cannot be undone and will remove the order from ERP/Mongo.
        </Text>
      </Modal>

      <Modal
        title="Confirmation"
        open={confirmationModalOpen}
        onCancel={() => setConfirmationModalOpen(false)}
        onOk={handleOutstandingProceed}
        okText="Yes"
        cancelText="No"
        okButtonProps={{
          disabled:
            (modalType === "START" && isDriveRunning) ||
            (modalType === "STOP" && !isDriveRunning),
        }}
        destroyOnHidden
      >
        {modalType === "START" ? (
          <div className="space-y-2">
            <p>
              Please ensure no outstanding drive is currently active. Are you
              sure you want to start the outstanding drive?
            </p>
          </div>
        ) : modalType === "STOP" ? (
          <div className="space-y-3">
            <p>
              The <strong>\"pending\"</strong> status of the currently running
              drive will be changed to <strong>\"unverified\"</strong>.
            </p>
            {outstandingCounts && (
              <div className="space-y-1 text-sm">
                <p>
                  Pending: <strong>{formatNumberUS2(outstandingCounts.pendingCount)}</strong>{" "}
                  &nbsp; Verified:{" "}
                  <strong>{formatNumberUS2(outstandingCounts.verifiedCount)}</strong>
                </p>
                <p>
                  Closed: <strong>{formatNumberUS2(outstandingCounts.closedCount)}</strong>
                </p>
              </div>
            )}
            <p>
              <strong>
                Are you sure you want to stop the outstanding drive?
              </strong>
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
