import { Typography } from "@/components/ui/typography";
import { supportedCurrencies } from "@/config/currencies";
import type { TransactionSummary } from "@/types/response";
import { formatTransactionAmount } from "../format-transaction-amount";

export function DailySummary({ summary }: { summary: TransactionSummary }) {
  const currency = supportedCurrencies.find(({ code }) => code === summary.currency);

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
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-success">{formatTransactionAmount(summary.income, summary.currency)}</Typography>
            </div>
            <div className="py-3 sm:px-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Expenses</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word text-destructive">{formatTransactionAmount(summary.expense, summary.currency)}</Typography>
            </div>
            <div className="py-3 sm:pl-4 sm:py-1">
              <Typography as="dt" variant="label-md" className="text-ink/65">Net total</Typography>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatTransactionAmount(summary.netTotal, summary.currency)}</Typography>
            </div>
          </dl>
        </div>
      ) : (
        <Typography as="p" variant="body-sm" role="status" className="mt-2 text-muted-foreground">
          Profile currency is unavailable.
        </Typography>
      )}
    </section>
  );
}
