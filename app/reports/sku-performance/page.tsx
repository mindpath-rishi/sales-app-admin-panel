"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { SkuPerformanceReportPageContent } from "@/features/reports/components/SkuPerformanceReportPageContent";

export default function SkuPerformanceReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <SkuPerformanceReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
