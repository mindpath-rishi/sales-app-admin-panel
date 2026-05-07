"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { CheckInReportPageContent } from "@/features/reports/components/CheckInReportPageContent";

export default function CheckInReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <CheckInReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
