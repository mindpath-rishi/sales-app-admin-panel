"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { SmAttendanceReportPageContent } from "@/features/reports/components/SmAttendanceReportPageContent";

export default function SmAttendanceReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <SmAttendanceReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
