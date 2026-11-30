import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { AddTransaction } from "./add-transaction";
import { DailySummary } from "./daily-summary";
import { ListTransaction } from "./list-transaction";
import { DateInput } from "@/components/date-input";
import { isSupportedCurrencyCode } from "@/config/currencies";
import { accountErrorMessage } from "@/features/account/api/account-error";
import type { AccountRecord } from "@/features/account/api/account-schemas";
import { accountQueryKey, listAccounts } from "@/features/account/api/list-accounts";
import { loadDummyAccounts, loadDummyTransactions } from "@/lib/dummy";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { Transaction } from "@/types/entity";
import type { TransactionAccountOptions } from "./transaction-form";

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

export function TransactionDaybook() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const accountQuery = useQuery({
    queryKey: [...accountQueryKey(sessionVersion), "transaction-options"],
    queryFn: async ({ signal }) => {
      const accounts = new Map<string, AccountRecord>();
      let page = 1;
      let totalPages: number;
      do {
        signal.throwIfAborted();
        const result = await listAccounts(page, signal);
        for (const account of result.accounts) {
          if (isSupportedCurrencyCode(account.currency.code)) accounts.set(account.id, account);
        }
        totalPages = result.pagination.totalPages;
        page++;
      } while (page <= totalPages);
      return Array.from(accounts.values());
    },
    networkMode: "always",
  });
  const [legacyAccounts] = useState(loadDummyAccounts);
  const [transactions, setTransactions] = useState<Transaction[]>(loadDummyTransactions);
  const [activeDate, setActiveDate] = useState(() => localDateString(new Date()));
  const loadingAccounts = accountQuery.isPending || (accountQuery.isFetching && !accountQuery.data);
  const accountOptions: TransactionAccountOptions = {
    accounts: accountQuery.data ?? [],
    legacyAccounts,
    loading: loadingAccounts,
    loadError: accountQuery.isError && !loadingAccounts
      ? accountErrorMessage(accountQuery.error, "Could not load accounts.")
      : null,
    retry: () => { void accountQuery.refetch(); },
  };

  const handleTransactionsChange = (nextTransactions: Transaction[], date?: string) => {
    setTransactions(nextTransactions);
    if (date !== undefined) setActiveDate(date);
  };

  const shiftDate = (amount: number) => {
    const next = new Date(`${activeDate}T00:00:00`);
    next.setDate(next.getDate() + amount);
    setActiveDate(localDateString(next));
  };

  return <>
    <div className="mt-4">
      <AddTransaction key={sessionVersion} accountOptions={accountOptions} activeDate={activeDate} transactions={transactions} onTransactionsChange={handleTransactionsChange} />
    </div>

    <SpacerY space={4} />

    <section aria-label="Active date" className="flex items-center justify-between border-2 border-ink bg-white px-4 py-2">
      <Button variant="outline" size="icon-sm" aria-label="Previous day" onClick={() => shiftDate(-1)}><ChevronLeft /></Button>
      <Typography as="label" variant="label-lg" className="flex items-center gap-3">
        <span className="hidden sm:inline">Active date</span>
        <span className="sm:hidden">Date</span>
        <DateInput label="Choose active date" value={activeDate} onChange={(date) => { if (date) setActiveDate(date); }} className="w-auto" />
        <Typography as="span" variant="body-sm" className="hidden md:inline">{formatActiveDate(activeDate)}</Typography>
      </Typography>
      <Button variant="outline" size="icon-sm" aria-label="Next day" disabled={activeDate >= localDateString(new Date())} onClick={() => shiftDate(1)}><ChevronRight /></Button>
    </section>

    <SpacerY space={4} />
    <DailySummary transactions={transactions} date={activeDate} />

    <SpacerY space={4} />
    <ListTransaction key={`${sessionVersion}-${activeDate}`} transactions={transactions} accountOptions={accountOptions} date={activeDate} onTransactionsChange={handleTransactionsChange} />
  </>;
}
