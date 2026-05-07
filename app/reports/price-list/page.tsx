"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { PriceListPageContent } from "@/features/reports/components/PriceListPageContent";

export default function PriceListPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <PriceListPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
