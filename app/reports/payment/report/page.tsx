"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { PaymentReportPageContent } from "@/features/reports/components/PaymentReportPageContent";

export default function PaymentReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <PaymentReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
