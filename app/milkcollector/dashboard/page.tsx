"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { MilkcollectorDashboardPage } from "@/features/milkcollector/components/MilkcollectorDashboardPage";

export default function MilkcollectorDashboardRoute() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <MilkcollectorDashboardPage />
      </OrdersLayout>
    </RouteGuard>
  );
}
