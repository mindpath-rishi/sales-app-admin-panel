"use client";

import Script from "next/script";
import { RouteGuard } from "@/core/components/RouteGuard";
import { ExecutivesLayout } from "@/features/executives/components/ExecutivesLayout";
import { SchedulersPageContent } from "@/features/schedulers/components/SchedulersPageContent";

export default function SchedulersPage() {
  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}`}
        strategy="afterInteractive"
      />
      <RouteGuard>
        <ExecutivesLayout>
          <SchedulersPageContent />
        </ExecutivesLayout>
      </RouteGuard>
    </>
  );
}

