"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { VanPerformanceReportPageContent } from "@/features/reports/components/VanPerformanceReportPageContent";

export default function VanPerformanceReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <VanPerformanceReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
