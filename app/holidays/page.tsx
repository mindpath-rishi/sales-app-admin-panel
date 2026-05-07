"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { HolidaysLayout } from "@/features/holiday/components/HolidaysLayout";
import { HolidaysPageContent } from "@/features/holiday/components/HolidaysPageContent";

export default function HolidaysPage() {
  return (
    <RouteGuard>
      <HolidaysLayout>
        <HolidaysPageContent />
      </HolidaysLayout>
    </RouteGuard>
  );
}
