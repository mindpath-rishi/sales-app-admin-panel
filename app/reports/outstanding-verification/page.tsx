"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { OutstandingVerificationReportPageContent } from "@/features/reports/components/OutstandingVerificationReportPageContent";

export default function OutstandingVerificationReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <OutstandingVerificationReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
