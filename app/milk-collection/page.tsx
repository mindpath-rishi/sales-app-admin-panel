"use client";

import { RouteGuard } from "@/core/components/RouteGuard";
import { MilkCollectionLayout } from "@/features/milk-collection/components/MilkCollectionLayout";
import { MilkCollectionPageContent } from "@/features/milk-collection/components/MilkCollectionPageContent";

export default function MilkCollectionPage() {
  return (
    <RouteGuard>
      <MilkCollectionLayout>
        <MilkCollectionPageContent />
      </MilkCollectionLayout>
    </RouteGuard>
  );
}
