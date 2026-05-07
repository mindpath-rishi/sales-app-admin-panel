"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { CowProductionReportPage } from "@/features/milkcollector/components/CowProductionReportPage";

export default function MilkcollectorCowProductionRoute() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <CowProductionReportPage />
      </OrdersLayout>
    </RouteGuard>
  );
}
