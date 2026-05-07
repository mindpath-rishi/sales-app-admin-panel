"use client";

import Link from "next/link";
import { useMemo } from "react";
import { RouteGuard } from "@/core/components/RouteGuard";
import { REPORT_MENU_ITEMS, REPORT_ROUTES } from "@/core/utils/constants";
import { useAuth } from "@/core/hooks/useAuth";
import { OrdersLayout } from "@/features/orders/components/OrdersLayout";

export default function ReportsPage() {
  const { user } = useAuth();

  const reportLinks = useMemo(() => {
    const base = REPORT_MENU_ITEMS.filter(
      (item) => !item.adminOnly || user?.userType === "ADMINHO",
    );
    if (user?.userType === "ADMINHO") {
      return [...base, { key: REPORT_ROUTES.dailyReport, label: "Daily Report" }];
    }
    return base;
  }, [user?.userType]);

  return (
    <RouteGuard>
      <OrdersLayout>
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Reports</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Select a report from the sidebar or use the links below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reportLinks.map((report) => (
              <Link
                key={report.key}
                href={report.key}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                {report.label}
              </Link>
            ))}
          </div>
        </div>
      </OrdersLayout>
    </RouteGuard>
  );
}
