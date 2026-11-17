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
      <h2 id="transaction-summary-heading" className="font-bold text-2xl">Daily summary</h2>
      <dl className="mt-3 grid divide-y-2 divide-ink sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
        <div className="py-3 sm:py-1 sm:pr-4">
          <dt className="text-sm text-ink/65">Income</dt>
          <dd className="font-bold tabular-nums text-success">{formatRupiah(incomeTotal)}</dd>
        </div>
        <div className="py-3 sm:px-4 sm:py-1">
          <dt className="text-sm text-ink/65">Expenses</dt>
          <dd className="font-bold tabular-nums text-destructive">{formatRupiah(expenseTotal)}</dd>
        </div>
        <div className="py-3 sm:pl-4 sm:py-1">
          <dt className="text-sm text-ink/65">Net total</dt>
          <dd className="font-bold tabular-nums">{formatRupiah(incomeTotal - expenseTotal)}</dd>
        </div>
      </dl>
    </section>
  );
}
