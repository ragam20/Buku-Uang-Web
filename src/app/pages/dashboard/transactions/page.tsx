import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { AddTransaction } from "@/features/transaction/components/add-transaction";
import { DailySummary } from "@/features/transaction/components/daily-summary";
import { ListTransaction } from "@/features/transaction/components/list-transaction";
import { TransactionDateInput } from "@/features/transaction/components/transaction-date-input";
import { loadDummyAccounts, loadDummyTransactions, saveDummyTransactions } from "@/types/dummy";
import type { NewTransaction, Transaction } from "@/types/entity";

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatActiveDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function TransactionPage() {
  const accounts = useMemo(() => loadDummyAccounts().filter((account) => account.currency.code === "IDR"), []);
  const [transactions, setTransactions] = useState<Transaction[]>(loadDummyTransactions);
  const [activeDate, setActiveDate] = useState(() => localDateString(new Date()));

  const commitTransactions = (nextTransactions: Transaction[], date: string) => {
    saveDummyTransactions(nextTransactions);
    setTransactions(nextTransactions);
    setActiveDate(date);
  };

  const handleAddTransaction = (transaction: Transaction) => {
    commitTransactions([transaction, ...transactions], transaction.date);
  };

  const handleEditTransaction = (id: Transaction["id"], values: NewTransaction) => {
    const nextTransactions = transactions.map((transaction) => transaction.id === id ? { ...values, id } : transaction);
    commitTransactions(nextTransactions, values.date);
  };

  const handleDeleteTransaction = (id: Transaction["id"]) => {
    commitTransactions(transactions.filter((transaction) => transaction.id !== id), activeDate);
  };

  const shiftDate = (amount: number) => {
    const next = new Date(`${activeDate}T00:00:00`);
    next.setDate(next.getDate() + amount);
    setActiveDate(localDateString(next));
  };

  return <div>
    <Head title="Transaction" />
    <main className="mt-2">
      <div>
        <Typography as="h1" variant="heading-lg">Transaction</Typography>
        <Typography variant="body-md">Track money coming in and going out.</Typography>
      </div>
      <div className="mt-4">
        <AddTransaction accounts={accounts} activeDate={activeDate} onAdd={handleAddTransaction} />
      </div>

      <SpacerY space={4} />

      <section aria-label="Active date" className="flex items-center justify-between border-2 border-ink bg-white px-4 py-2">
        <Button variant="outline" size="icon-sm" aria-label="Previous day" onClick={() => shiftDate(-1)}><ChevronLeft /></Button>
        <Typography as="label" variant="label-lg" className="flex items-center gap-3">
          <span className="hidden sm:inline">Active date</span>
          <span className="sm:hidden">Date</span>
          <TransactionDateInput label="Choose active date" value={activeDate} onChange={(date) => { if (date) setActiveDate(date); }} className="w-auto" />
          <Typography as="span" variant="body-sm" className="hidden md:inline">{formatActiveDate(activeDate)}</Typography>
        </Typography>
        <Button variant="outline" size="icon-sm" aria-label="Next day" disabled={activeDate >= localDateString(new Date())} onClick={() => shiftDate(1)}><ChevronRight /></Button>
      </section>

      <SpacerY space={4} />
      <DailySummary transactions={transactions} date={activeDate} />

      <SpacerY space={4} />
      <ListTransaction key={activeDate} transactions={transactions} accounts={accounts} date={activeDate} onEdit={handleEditTransaction} onDelete={handleDeleteTransaction} />
    </main>
  </div>;
}
