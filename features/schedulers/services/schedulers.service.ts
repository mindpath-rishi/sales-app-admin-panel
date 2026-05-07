"use client";

import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";

export function createNewProductInMongo() {
  return apiService.post(ENDPOINTS.scheduler.createNewProductInMongo, {});
}

export function updateProductInMongo() {
  return apiService.post(ENDPOINTS.scheduler.updateProductInMongo, {});
}

export function createNewCustomerInMongo() {
  return apiService.post(ENDPOINTS.scheduler.createNewCustomerInMongo, {});
}

export function updateCustomerInMongo() {
  return apiService.post(ENDPOINTS.scheduler.updateCustomerInMongo, {});
}

export function updateParentIdInUserDoc() {
  return apiService.get(ENDPOINTS.scheduler.updateParentIdInUserDoc);
}

export function updateUserDashboardData() {
  return apiService.get(ENDPOINTS.scheduler.updateUserDashboardData);
}

export function updateNonUserDashboardData() {
  return apiService.get(ENDPOINTS.scheduler.updateNonCustomerDashboardData);
}

export function updateAssociatedSMListToMongo() {
  return apiService.get(ENDPOINTS.scheduler.updateAssociatedSMListToMongo);
}

export function createCustomerStatements() {
  return apiService.get(ENDPOINTS.scheduler.createCustomerStatements);
}

export function createCustomerPendingInvoice() {
  return apiService.get(ENDPOINTS.scheduler.createCustomerPendingInvoice);
}

export function createCustomerInvoiceAgainstOrder() {
  return apiService.get(ENDPOINTS.scheduler.createCustomerInvoiceAgainstOrder);
}

export function storeInProgressOrderInErp() {
  return apiService.get(ENDPOINTS.scheduler.storeInProgressOrderInErp);
}

export function updateOrderStatusToBilled() {
  return apiService.get(ENDPOINTS.scheduler.updateOrderStatusToBilled);
}

export function updateInvoiceOrderGap() {
  return apiService.get(ENDPOINTS.scheduler.updateInvoiceOrderGap);
}

export function updateCustomerPerformance() {
  return apiService.get(ENDPOINTS.scheduler.updateCustomerPerformance);
}

export function updateSkuPerformance() {
  return apiService.get(ENDPOINTS.scheduler.updateSkuPerformance);
}

export function updateVanPerformance() {
  return apiService.get(ENDPOINTS.scheduler.updateVanPerformance);
}

export function updateFocusedPackReport() {
  return apiService.get(ENDPOINTS.scheduler.updateFocusedPackReport);
}

export function updateCustomerCategory() {
  return apiService.get(ENDPOINTS.scheduler.updateCustomerCategory);
}

export function updateBanks() {
  return apiService.get(ENDPOINTS.scheduler.updateBanks);
}

export function mapSalesmanToSm() {
  return apiService.get(ENDPOINTS.scheduler.mapSalesmanToSm);
}

export function updateTgtVsAchieve() {
  return apiService.get(ENDPOINTS.scheduler.updateTgtVsAchieve);
}

export function pushMilkCollectionDataInErp() {
  return apiService.get(ENDPOINTS.scheduler.pushMilkCollectionDataInErp);
}

export function orderDeleteErpMongo(orderNumber: string) {
  return apiService.post(ENDPOINTS.scheduler.orderDeleteErpMongo, {
    orderId: orderNumber,
  });
}

export type OutstandingCounts = {
  pendingCount: number;
  verifiedCount: number;
  closedCount: number;
  legalCount: number;
};

export type OutstandingCountsResponse = {
  status?: number;
  body?: OutstandingCounts;
};

export function getOutstandingVerificationCounts() {
  return apiService.get<OutstandingCountsResponse>(
    ENDPOINTS.scheduler.outstandingVerificationCounts,
  );
}

export function startOutstandingDrive() {
  return apiService.post(ENDPOINTS.scheduler.startOutstandingDrive, {});
}

export function stopOutstandingDrive() {
  return apiService.post(ENDPOINTS.scheduler.stopOutstandingDrive, {});
}

