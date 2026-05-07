"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { FocusedPackReportPageContent } from "@/features/reports/components/FocusedPackReportPageContent";

export default function FocusedPackReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <FocusedPackReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
