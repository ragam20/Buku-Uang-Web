import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { Typography } from "@/components/ui/typography";
import { ListLedgerEntries } from "@/features/balance-history/components/list-ledger-entries";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function BalanceHistoryPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  return <div className="mt-2 min-w-0">
    <Head title="Balance History" />
    <Typography as="h1" variant="heading-lg">Balance History</Typography>
    <Typography as="p" variant="body-md">Track all balance movements across your accounts.</Typography>
    <SpacerY space={4} />
    <ListLedgerEntries key={sessionVersion} sessionVersion={sessionVersion} />
  </div>;
}
