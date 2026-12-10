import { Typography } from "@/components/ui/typography";
import { supportedCurrencies } from "@/config/currencies";
import { useUser } from "@/hooks/use-user";
import type { ListedTransaction } from "@/types/response";
import { formatTransactionAmount } from "../format-transaction-amount";

type DailySummaryProps = {
  transactions: ListedTransaction[];
};

export function DailySummary({ transactions }: DailySummaryProps) {
  const { data: user, isPending } = useUser();
  const currency = supportedCurrencies.find(({ code }) => code === user?.settings[0]?.baseCurrency);

  let income = 0;
  let expense = 0;
  const scale = 10 ** (currency?.decimalPlaces ?? 0);
  if (currency) {
    for (const transaction of transactions) {
      if (transaction.type === "transfer" || transaction.account?.currencyCode !== currency.code) continue;
      if (transaction.type === "income") income += Math.round(Number(transaction.amount) * scale);
      if (transaction.type === "expense") expense += Math.round(Number(transaction.amount) * scale);
    }
  }

  return (
    <section aria-labelledby="transaction-summary-heading" className="border-2 border-ink bg-white px-4 py-2">
      <Typography as="h2" variant="heading-sm" id="transaction-summary-heading">Daily summary</Typography>
      {currency ? (
        <div className="mt-3">
          <Typography as="h3" variant="label-md" id="transaction-summary-currency" className="mb-2">
            {currency.name} ({currency.code})
          </Typography>
          <dl aria-labelledby="transaction-summary-currency" className="grid divide-y-2 divide-ink sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
            <div className="py-3 sm:py-1 sm:pr-4">
              <Typography as="dt" variant="label-md" className="text-ink/65">Income</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-success">{formatTransactionAmount(income / scale, currency.code)}</Typography>
            </div>
            <div className="py-3 sm:px-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Expenses</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-destructive">{formatTransactionAmount(expense / scale, currency.code)}</Typography>
            </div>
            <div className="py-3 sm:pl-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Net total</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatTransactionAmount((income - expense) / scale, currency.code)}</Typography>
            </div>
          </dl>
        </div>
      ) : (
        <Typography as="p" variant="body-sm" role="status" className="mt-2 text-muted-foreground">
          {isPending ? "Loading profile currency…" : "Profile currency is unavailable."}
        </Typography>
      )}
    </section>
  );
}
