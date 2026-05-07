"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { InvoiceAgainstOrderReportPageContent } from "@/features/reports/components/InvoiceAgainstOrderReportPageContent";

export default function InvoiceAgainstOrderReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <InvoiceAgainstOrderReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
