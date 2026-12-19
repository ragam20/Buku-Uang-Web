import { Head } from "@/components/seo/head";
import { TransactionDaybook } from "@/features/transaction/components/transaction-daybook";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function TransactionPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Transaction" />
    <TransactionDaybook key={sessionVersion} sessionVersion={sessionVersion} />
  </div>;
}
