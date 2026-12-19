import { PageHeader } from "@/components/page-header";
import { Head } from "@/components/seo/head";
import { AnalyticsDashboard } from "@/features/analytics/components/analytics-dashboard";

export default function AnalyticsPage() {
  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Analytics" />
    <PageHeader title="Analytics" />
    <AnalyticsDashboard />
  </div>;
}
