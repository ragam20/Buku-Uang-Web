import { useState } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { accountQueryKey, getListAccounts } from "@/features/account/api/list-accounts";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { AccountRecord, Transaction } from "@/types/entity";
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
  const queryClient = useQueryClient();
  const accountKey = accountQueryKey(sessionVersion);
  const recentTransactionsKey = ["recent-transactions", sessionVersion] as const;
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: recentTransactionsKey,
    queryFn: skipToken,
    gcTime: Infinity,
  });
  const accountQuery = useQuery({
    queryKey: [...accountKey, "transaction-options"],
    queryFn: async ({ signal }) => {
      const accounts = new Map<string, AccountRecord>();
      let page = 1;
      let totalPages: number;
      do {
        signal.throwIfAborted();
        const result = await getListAccounts({ page, limit: 5 }, signal);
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
  const [activeDate, setActiveDate] = useState(() => localDateString(new Date()));
  const loadingAccounts = accountQuery.isPending || (accountQuery.isFetching && !accountQuery.data);
  const accountOptions: TransactionAccountOptions = {
    accounts: accountQuery.data ?? [],
    loading: loadingAccounts,
    loadError: accountQuery.isError && !loadingAccounts
      ? accountErrorMessage(accountQuery.error, "Could not load accounts.")
      : null,
    retry: () => { void accountQuery.refetch(); },
  };

  const handleCreated = (transaction: Transaction) => {
    queryClient.setQueryData<Transaction[]>(recentTransactionsKey, (previous = []) => [
      transaction,
      ...previous.filter(({ id }) => id !== transaction.id),
    ]);
    setActiveDate(transaction.date);
    void queryClient.cancelQueries({ queryKey: accountKey })
      .then(() => queryClient.invalidateQueries({ queryKey: accountKey }));
  };

  const shiftDate = (amount: number) => {
    const next = new Date(`${activeDate}T00:00:00`);
    next.setDate(next.getDate() + amount);
    setActiveDate(localDateString(next));
  };

  return <>
    <div className="mt-4">
      <AddTransaction key={sessionVersion} sessionVersion={sessionVersion} accountOptions={accountOptions} activeDate={activeDate} onCreated={handleCreated} />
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

    <Typography variant="body-sm" className="my-4 text-muted-foreground">
      The summary and list show transactions added in this tab since it was opened or reloaded.
    </Typography>
    <DailySummary transactions={transactions} date={activeDate} />

    <SpacerY space={4} />
    <ListTransaction key={`${sessionVersion}-${activeDate}-${transactions[0]?.id ?? ""}`} transactions={transactions} accounts={accountOptions.accounts} date={activeDate} />
  </>;
}
