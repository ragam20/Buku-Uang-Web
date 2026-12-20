import { ArrowDownLeft, ArrowUpRight, Equal } from "lucide-react";
import { Typography } from "@/components/ui/typography";
import { supportedCurrencies } from "@/config/currencies";
import type { TransactionSummary } from "@/types/response";
import { formatTransactionAmount } from "../format-transaction-amount";

export function DailySummary({ summary }: { summary: TransactionSummary }) {
  const currency = supportedCurrencies.find(({ code }) => code === summary.currency);
  const formatAmount = (amount: TransactionSummary["income"]) =>
    currency ? formatTransactionAmount(amount, currency.code) : "";
  const totals = [
    { label: "Income", amount: formatAmount(summary.income), icon: ArrowDownLeft, color: "text-success" },
    { label: "Expenses", amount: formatAmount(summary.expense), icon: ArrowUpRight, color: "text-destructive" },
    { label: "Net total", amount: formatAmount(summary.netTotal), icon: Equal, color: "text-ink" },
  ];
  const amountSize = totals.some(({ amount }) => amount.length > 18)
    ? "@max-md:text-xl/7 @md:@max-4xl:text-[1.75rem]/9"
    : "@max-4xl:text-[1.75rem]/9";

  return (
    <section aria-labelledby="transaction-summary-heading" className="data-panel">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 @xl:px-6">
        <Typography as="h2" variant="heading-sm" id="transaction-summary-heading">Daily summary</Typography>
        {currency && <Typography variant="body-sm" className="text-muted-foreground">
          {currency.name} ({currency.code})
        </Typography>}
      </header>
      {currency ? (
        <dl className="flex flex-col gap-px border-t border-ink bg-ink/25 @4xl:flex-row @4xl:flex-wrap">
          {totals.map(({ label, amount, icon: Icon, color }) => (
            <div key={label} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-card px-4 py-3 last:bg-accent @xl:px-6 @4xl:grow @4xl:flex-col @4xl:items-end @4xl:py-5">
              <Typography as="dt" variant="label-lg" className="flex items-center gap-1 font-semibold">
                <Icon aria-hidden="true" className={`size-4 ${color}`} />
                {label}
              </Typography>
              <Typography as="dd" variant="numeric-lg" className={`ml-auto max-w-full ${amountSize} ${color}`}>
                {amount}
              </Typography>
            </div>
          ))}
        </dl>
      ) : (
        <Typography variant="body-sm" role="status">Profile currency is unavailable.</Typography>
      )}
    </section>
  );
}
