import { useState } from "react";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Typography } from "@/components/ui/typography";
import { isSupportedCurrencyCode } from "@/config/currencies";
import type { ListedTransaction } from "@/types/response";
import { formatTransactionAmount } from "../format-transaction-amount";

const pageSize = 5;

type ListTransactionProps = {
  transactions: ListedTransaction[];
};

export function ListTransaction({ transactions }: ListTransactionProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(transactions.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const paginatedTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <Typography as="h2" variant="heading-sm" id="transaction-list-heading">Transaction list</Typography>
      </div>
      {transactions.length ? <ul className="divide-y-2 divide-ink border-y-2 border-ink">
        {paginatedTransactions.map((transaction) => {
          const details = transaction.type === "transfer"
            ? `${transaction.sourceAccount?.name ?? "Account"} → ${transaction.destinationAccount?.name ?? "Account"}`
            : `${transaction.category?.name ?? "Category"} · ${transaction.account?.name ?? "Account"}`;
          const currencyCode = (transaction.type === "transfer" ? transaction.sourceAccount : transaction.account)?.currencyCode;
          const amount = isSupportedCurrencyCode(currencyCode)
            ? formatTransactionAmount(transaction.amount, currencyCode)
            : [transaction.amount, currencyCode].filter(Boolean).join(" ");
          return <li key={transaction.id} className="flex items-center justify-between gap-4 py-4">
            <span className="min-w-0">
              <Typography as="span" variant="title-md" className="block truncate">{transaction.name}</Typography>
              <Typography as="span" variant="body-sm" className="block text-muted-foreground">{details}</Typography>
              {transaction.description && <Typography as="span" variant="body-sm" className="block wrap-break-word text-muted-foreground">
                {transaction.description}
              </Typography>}
            </span>
            <Typography as="span" variant="label-lg" className={`shrink-0 tabular-nums ${transaction.type === "income" ? "text-success" : transaction.type === "expense" ? "text-destructive" : "text-ink"}`}>
              {transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "↔"}{amount}
            </Typography>
          </li>;
        })}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <Typography as="p" variant="label-lg">No transactions added for this date</Typography>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
