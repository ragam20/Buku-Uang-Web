import { Typography } from "@/components/ui/typography";
import { supportedCurrencies } from "@/config/currencies";
import type { Transaction } from "@/types/entity";
import { formatTransactionAmount } from "../format-transaction-amount";

type DailySummaryProps = {
  transactions: Transaction[];
  date: string;
};

export function DailySummary({ transactions, date }: DailySummaryProps) {
  const dailyTransactions = transactions.filter((transaction) => transaction.date === date);
  const summaries = supportedCurrencies.flatMap(({ code, name, decimalPlaces }) => {
    const matching = dailyTransactions.filter((transaction) => transaction.currencyCode === code);
    if (matching.length === 0 && (dailyTransactions.length > 0 || code !== "IDR")) return [];

    const scale = 10 ** decimalPlaces;
    let income = 0;
    let expense = 0;
    for (const transaction of matching) {
      if (transaction.type === "income") income += Math.round(transaction.amount * scale);
      if (transaction.type === "expense") expense += Math.round(transaction.amount * scale);
    }
    return [{ code, name, income: income / scale, expense: expense / scale, net: (income - expense) / scale }];
  });

  return (
    <section aria-labelledby="transaction-summary-heading" className="border-2 border-ink bg-white px-4 py-2">
      <Typography as="h2" variant="heading-sm" id="transaction-summary-heading">Daily summary</Typography>
      {summaries.map(({ code, name, income, expense, net }, index) => (
        <div key={code} className={index > 0 ? "mt-3 border-t-2 border-ink pt-3" : "mt-3"}>
          {summaries.length > 1 && <Typography as="h3" variant="label-md" className="mb-2">{name} ({code})</Typography>}
          <dl aria-label={name} className="grid divide-y-2 divide-ink sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
            <div className="py-3 sm:py-1 sm:pr-4">
              <Typography as="dt" variant="label-md" className="text-ink/65">Income</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-success">{formatTransactionAmount(income, code)}</Typography>
            </div>
            <div className="py-3 sm:px-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Expenses</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-destructive">{formatTransactionAmount(expense, code)}</Typography>
            </div>
            <div className="py-3 sm:pl-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Net total</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatTransactionAmount(net, code)}</Typography>
            </div>
          </dl>
        </div>
      ))}
    </section>
  );
}
