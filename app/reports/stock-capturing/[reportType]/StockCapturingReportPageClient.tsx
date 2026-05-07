"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";
import {
  StockCapturingReportPageContent,
  type StockCapturingReportType,
} from "@/features/reports/components/StockCapturingReportPageContent";

type StockCapturingReportPageClientProps = {
  reportType: StockCapturingReportType;
};

export function StockCapturingReportPageClient({ reportType }: StockCapturingReportPageClientProps) {
  return (
    <RouteGuard>
      <OrdersLayout>
        <StockCapturingReportPageContent reportType={reportType} />
      </OrdersLayout>
    </RouteGuard>
  );
}
