"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { AuditReportPageContent } from "@/features/reports/components/AuditReportPageContent";

export default function AuditReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <AuditReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
