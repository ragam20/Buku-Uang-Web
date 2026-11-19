import { Typography } from "@/components/ui/typography";
import type { Transaction } from "@/types/entity";

type DailySummaryProps = {
  transactions: Transaction[];
  date: string;
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DailySummary({ transactions, date }: DailySummaryProps) {
  const dailyTransactions = transactions.filter((transaction) => transaction.date === date);
  const incomeTotal = dailyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenseTotal = dailyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  return (
    <section aria-labelledby="transaction-summary-heading" className="border-2 border-ink bg-white px-4 py-2">
      <Typography as="h2" variant="heading-sm" id="transaction-summary-heading">Daily summary</Typography>
      <dl className="mt-3 grid divide-y-2 divide-ink sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
        <div className="py-3 sm:py-1 sm:pr-4">
          <Typography as="dt" variant="label-lg" className="text-ink/65 md:text-xl">Income</Typography>
          <Typography as="dd" variant="numeric-md" className="wrap-break-word text-success">{formatRupiah(incomeTotal)}</Typography>
        </div>
        <div className="py-3 sm:px-4 sm:py-1">
          <Typography as="dt" variant="label-md" className="text-ink/65 md:text-xl">Expenses</Typography>
          <Typography as="dd" variant="numeric-md" className="wrap-break-word text-destructive">{formatRupiah(expenseTotal)}</Typography>
        </div>
        <div className="py-3 sm:pl-4 sm:py-1">
          <Typography as="dt" variant="label-md" className="text-ink/65 md:text-xl">Net total</Typography>
          <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatRupiah(incomeTotal - expenseTotal)}</Typography>
        </div>
      </dl>
    </section>
  );
}
