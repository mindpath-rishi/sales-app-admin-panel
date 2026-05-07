"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import { ProductStockReportPageContent } from "@/features/reports/components/ProductStockReportPageContent";

export default function ProductStockReportPage() {
  return (
    <RouteGuard>
      <OrdersLayout>
        <ProductStockReportPageContent />
      </OrdersLayout>
    </RouteGuard>
  );
}
