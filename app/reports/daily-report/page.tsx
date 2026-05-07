"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { DailyReportPageContent } from "@/features/reports/components/DailyReportPageContent";

export default function DailyReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <DailyReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
