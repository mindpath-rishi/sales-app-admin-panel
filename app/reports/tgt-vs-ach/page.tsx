"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { TgtVsAchieveReportPageContent } from "@/features/reports/components/TgtVsAchieveReportPageContent";

export default function TgtVsAchieveReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <TgtVsAchieveReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
