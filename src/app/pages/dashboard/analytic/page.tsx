import { Head } from "@/components/seo/head";
import { Typography } from "@/components/ui/typography";
import { AnalyticsDashboard } from "@/features/analytics/components/analytics-dashboard";

export default function AnalyticsPage() {
  return <>
    <Head title="Analytics" />
    <main className="mt-2 min-w-0 space-y-4">
      <Typography as="h1" variant="heading-lg">Analytics</Typography>
      <AnalyticsDashboard />
    </main>
  </>;
}
