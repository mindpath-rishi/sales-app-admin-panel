"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { SmRankingsLayout } from "@/features/sm-rankings/components/SmRankingsLayout";
import { SmRankingsPageContent } from "@/features/sm-rankings/components/SmRankingsPageContent";

export default function SmRankingsPage() {
  return (
    <RouteGuard>
      <SmRankingsLayout>
        <SmRankingsPageContent />
      </SmRankingsLayout>
    </RouteGuard>
  );
}
