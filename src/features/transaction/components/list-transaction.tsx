import { useState } from "react";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Typography } from "@/components/ui/typography";
import type { Account, Category, Transaction } from "@/types/entity";
import { categories } from "@/types/dummy";

const pageSize = 5;

type ListTransactionProps = {
  transactions: Transaction[];
  accounts: Account[];
  date: string;
};

function getCategoriesForType(items: Category[], type: "income" | "expense"): Category[] {
  return items.flatMap((item) => [
    ...(item.type === type ? [item] : []),
    ...(item.children ? getCategoriesForType(item.children, type) : []),
  ]);
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ListTransaction({ transactions, accounts, date }: ListTransactionProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const dailyTransactions = transactions.filter((transaction) => transaction.date === date);
  const totalPages = Math.ceil(dailyTransactions.length / pageSize);
  const paginatedTransactions = dailyTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <Typography as="h2" variant="heading-sm" id="transaction-list-heading">Transaction list</Typography>
      </div>
      {dailyTransactions.length ? <ul className="divide-y-2 divide-ink border-y-2 border-ink">
        {paginatedTransactions.map((transaction) => {
          const isTransfer = transaction.type === "transfer";
          const account = !isTransfer ? accounts.find((item) => String(item.id) === transaction.accountId) : undefined;
          const sourceAccount = isTransfer ? accounts.find((item) => String(item.id) === transaction.sourceAccountId) : undefined;
          const destinationAccount = isTransfer ? accounts.find((item) => String(item.id) === transaction.destinationAccountId) : undefined;
          const category = !isTransfer ? getCategoriesForType(categories, transaction.type).find((item) => String(item.id) === transaction.categoryId) : undefined;
          return <li key={transaction.id} className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <Typography as="label" variant="label-lg" className="truncate text-xl">{transaction.description || category?.name || "Transaction"}</Typography>
              <Typography variant="body-sm" className="text-muted-foreground">{isTransfer ? `${sourceAccount?.name ?? "Account"} → ${destinationAccount?.name ?? "Account"}` : `${category?.name ?? "Category"} · ${account?.name ?? "Account"}`}</Typography>
            </div>
            <Typography as="p" variant="label-lg" className={`shrink-0 tabular-nums ${transaction.type === "income" ? "text-success" : transaction.type === "expense" ? "text-destructive" : "text-ink"}`}>
              {transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "↔"}{formatRupiah(transaction.amount)}
            </Typography>
          </li>;
        })}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <Typography as="p" variant="label-lg">No transactions yet</Typography>
        <Typography variant="body-sm" className="mt-1 text-muted-foreground">Add a transaction for this date to see it here.</Typography>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </section>
  );
}
