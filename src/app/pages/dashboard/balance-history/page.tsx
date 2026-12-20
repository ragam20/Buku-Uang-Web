import { PageHeader } from "@/components/page-header";
import { Head } from "@/components/seo/head";
import { ListLedgerEntries } from "@/features/balance-history/components/list-ledger-entries";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function BalanceHistoryPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Balance History" />
    <PageHeader title="Balance History" description="Track all balance movements across your accounts." />
    <ListLedgerEntries key={sessionVersion} sessionVersion={sessionVersion} />
  </div>;
}
