import { useState } from "react";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Typography } from "@/components/ui/typography";
import type { AccountRecord, Transaction } from "@/types/entity";
import { formatTransactionAmount } from "../format-transaction-amount";

const pageSize = 5;

type ListTransactionProps = {
  transactions: Transaction[];
  accounts: Pick<AccountRecord, "id" | "name">[];
  date: string;
};

export function ListTransaction({ transactions, accounts, date }: ListTransactionProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const dailyTransactions = transactions.filter((transaction) => transaction.date === date);
  const totalPages = Math.ceil(dailyTransactions.length / pageSize);
  const paginatedTransactions = dailyTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const accountName = (id: string) => accounts.find((account) => account.id === id)?.name ?? "Account";

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <Typography as="h2" variant="heading-sm" id="transaction-list-heading">Transaction list</Typography>
      </div>
      {dailyTransactions.length ? <ul className="divide-y-2 divide-ink border-y-2 border-ink">
        {paginatedTransactions.map((transaction) => {
          const details = transaction.type === "transfer"
            ? `${accountName(transaction.sourceAccountId)} → ${accountName(transaction.destinationAccountId)}`
            : `${transaction.categoryName ?? "Category"} · ${accountName(transaction.accountId)}`;
          return <li key={transaction.id} className="flex items-center justify-between gap-4 py-4">
            <span className="min-w-0">
              <Typography as="span" variant="title-md" className="block truncate">{transaction.name}</Typography>
              <Typography as="span" variant="body-sm" className="block text-muted-foreground">{details}</Typography>
              {transaction.description && <Typography as="span" variant="body-sm" className="block wrap-break-word text-muted-foreground">
                {transaction.description}
              </Typography>}
            </span>
            <Typography as="span" variant="label-lg" className={`shrink-0 tabular-nums ${transaction.type === "income" ? "text-success" : transaction.type === "expense" ? "text-destructive" : "text-ink"}`}>
              {transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "↔"}{formatTransactionAmount(transaction.amount, transaction.currencyCode)}
            </Typography>
          </li>;
        })}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <Typography as="p" variant="label-lg">No transactions added for this date</Typography>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </section>
  );
}
