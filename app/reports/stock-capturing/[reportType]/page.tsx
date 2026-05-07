import { notFound } from "next/navigation";
import { StockCapturingReportPageClient } from "./StockCapturingReportPageClient";
import type { StockCapturingReportType } from "@/features/reports/components/StockCapturingReportPageContent";

const VALID_REPORT_TYPES = ["report", "isActivityReport"] as const;

/** Required for `output: "export"` — pre-render both Angular-equivalent routes. */
export function generateStaticParams() {
  return VALID_REPORT_TYPES.map((reportType) => ({ reportType }));
}

type PageProps = {
  params: Promise<{ reportType: string }>;
};

export default async function StockCapturingReportPage({ params }: PageProps) {
  const { reportType } = await params;
  const raw = String(reportType ?? "");
  if (!VALID_REPORT_TYPES.includes(raw as (typeof VALID_REPORT_TYPES)[number])) {
    notFound();
  }
  return (
    <StockCapturingReportPageClient reportType={raw as StockCapturingReportType} />
  );
}
