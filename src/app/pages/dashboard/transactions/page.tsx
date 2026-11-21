import { Head } from "@/components/seo/head";
import { Typography } from "@/components/ui/typography";
import { TransactionDaybook } from "@/features/transaction/components/transaction-daybook";

export default function TransactionPage() {
  return <div>
    <Head title="Transaction" />
    <main className="mt-2">
      <div>
        <Typography as="h1" variant="heading-lg">Transaction</Typography>
        <Typography variant="body-md">Track money coming in and going out.</Typography>
      </div>
      <TransactionDaybook />
    </main>
  </div>;
}
