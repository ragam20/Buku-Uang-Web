import { PageHeader } from "@/components/page-header";
import { Head } from "@/components/seo/head";

export default function SettingPage() {
  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Setting" />
    <PageHeader title="Setting" />
  </div>
}
