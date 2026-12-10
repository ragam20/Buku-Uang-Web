import { Head } from "@/components/seo/head";
import { Typography } from "@/components/ui/typography";
import { TransactionDaybook } from "@/features/transaction/components/transaction-daybook";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function TransactionPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <div>
    <Head title="Transaction" />
    <main className="mt-2">
      <div>
        <Typography as="h1" variant="heading-lg">Transaction</Typography>
        <Typography variant="body-md">Track money coming in and going out.</Typography>
      </div>
      <TransactionDaybook key={sessionVersion} sessionVersion={sessionVersion} />
    </main>
  </div>;
}
