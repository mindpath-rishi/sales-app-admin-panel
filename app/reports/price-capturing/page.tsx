"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { PriceCapturingReportPageContent } from "@/features/reports/components/PriceCapturingReportPageContent";

export default function PriceCapturingReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <PriceCapturingReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
