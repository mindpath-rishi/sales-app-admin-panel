"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { CustomerPerformanceReportPageContent } from "@/features/reports/components/CustomerPerformanceReportPageContent";

export default function CustomerPerformanceReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <CustomerPerformanceReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
