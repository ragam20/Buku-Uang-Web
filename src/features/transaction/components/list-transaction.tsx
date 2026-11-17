import { useEffect, useState } from "react";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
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

  useEffect(() => {
    setCurrentPage(1);
  }, [date]);

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="transaction-list-heading" className="font-bold text-2xl">Transaction list</h2>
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
              <p className="truncate font-bold">{transaction.description || category?.name || "Transaction"}</p>
              <p className="text-sm text-muted-foreground">{isTransfer ? `${sourceAccount?.name ?? "Account"} → ${destinationAccount?.name ?? "Account"}` : `${category?.name ?? "Category"} · ${account?.name ?? "Account"}`}</p>
            </div>
            <p className={`shrink-0 font-bold ${transaction.type === "income" ? "text-success" : transaction.type === "expense" ? "text-destructive" : "text-ink"}`}>
              {transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "↔"}{formatRupiah(transaction.amount)}
            </p>
          </li>;
        })}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <p className="font-bold">No transactions yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Add a transaction for this date to see it here.</p>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </section>
  );
}
