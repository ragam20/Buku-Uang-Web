import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import type { AccountRecord } from "@/types/entity";
import type { ListedTransaction } from "@/types/response";
import { getListTransactions, transactionQueryKey } from "../api/list-transactions";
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
  const now = new Date();
  const localToday = localDateString(now);
  const utcToday = now.toISOString().slice(0, 10);
  const lastDate = localToday > utcToday ? localToday : utcToday;
  const [activeDate, setActiveDate] = useState(localToday);
  const [revealedTransaction, setRevealedTransaction] = useState<{ id: string; sessionVersion: number }>();
  const transactionQuery = useQuery({
    queryKey: transactionQueryKey(sessionVersion, activeDate),
    queryFn: ({ signal }) => getListTransactions(activeDate, signal),
    networkMode: "always",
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
  const loadingAccounts = accountQuery.isPending || (accountQuery.isFetching && !accountQuery.data);
  const accountOptions: TransactionAccountOptions = {
    accounts: accountQuery.data ?? [],
    loading: loadingAccounts,
    loadError: accountQuery.isError && !loadingAccounts
      ? accountErrorMessage(accountQuery.error, "Could not load accounts.")
      : null,
    retry: () => { void accountQuery.refetch(); },
  };

  const changeActiveDate = (date: string) => {
    setRevealedTransaction(undefined);
    setActiveDate(date);
  };

  const handleCreated = (date: string) => {
    changeActiveDate(date);
    const key = transactionQueryKey(sessionVersion, date);
    void queryClient.cancelQueries({ queryKey: key })
      .then(() => queryClient.invalidateQueries({ queryKey: key }));
    void queryClient.cancelQueries({ queryKey: accountKey })
      .then(() => queryClient.invalidateQueries({ queryKey: accountKey }));
  };

  const handleDeleted = async (date: string, id: string) => {
    const transactionKey = transactionQueryKey(sessionVersion, date);
    const ledgerKey = ["ledger-entries", sessionVersion] as const;
    const affectedQueries = [transactionKey, accountKey, ledgerKey];
    await Promise.all(affectedQueries.map((queryKey) => queryClient.cancelQueries({ queryKey })));
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

    queryClient.setQueryData<ListedTransaction[]>(transactionKey, (transactions) =>
      transactions?.filter((transaction) => transaction.id !== id));
    void Promise.all(affectedQueries.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
  };

  const handleUpdated = async (id: string, previousDate: string, date: string) => {
    const previousKey = transactionQueryKey(sessionVersion, previousDate);
    const affectedQueries = [previousKey, accountKey, ["ledger-entries", sessionVersion] as const];
    if (date !== previousDate) affectedQueries.push(transactionQueryKey(sessionVersion, date));

    await Promise.all(affectedQueries.map((queryKey) => queryClient.cancelQueries({ queryKey })));
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

    if (date !== previousDate) {
      queryClient.setQueryData<ListedTransaction[]>(previousKey, (transactions) =>
        transactions?.filter((transaction) => transaction.id !== id));
    }
    void Promise.all(affectedQueries.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    setRevealedTransaction({ id, sessionVersion });
    setActiveDate(date);
  };

  const shiftDate = (amount: number) => {
    const next = new Date(`${activeDate}T00:00:00`);
    next.setDate(next.getDate() + amount);
    changeActiveDate(localDateString(next));
  };

  return <>
    <div className="mt-4">
      <AddTransaction
        key={sessionVersion}
        sessionVersion={sessionVersion}
        accountOptions={accountOptions}
        activeDate={activeDate > localToday ? localToday : activeDate}
        onCreated={handleCreated}
      />
    </div>

    <SpacerY space={4} />

    <section aria-label="Active date" className="flex items-center justify-between border-2 border-ink bg-white px-4 py-2">
      <Button variant="outline" size="icon-sm" aria-label="Previous day" onClick={() => shiftDate(-1)}><ChevronLeft /></Button>
      <Typography as="label" variant="label-lg" className="flex items-center gap-3">
        <span className="hidden sm:inline">Active date</span>
        <span className="sm:hidden">Date</span>
        <DateInput label="Choose active date" value={activeDate} onChange={(date) => { if (date) changeActiveDate(date); }} maxDate={lastDate} className="w-auto" />
        <Typography as="span" variant="body-sm" className="hidden md:inline">{formatActiveDate(activeDate)}</Typography>
      </Typography>
      <Button variant="outline" size="icon-sm" aria-label="Next day" disabled={activeDate >= lastDate} onClick={() => shiftDate(1)}><ChevronRight /></Button>
    </section>

    <SpacerY space={4} />
    {transactionQuery.isPending && (
      <Typography as="p" variant="body-md" role="status">Loading transactions…</Typography>
    )}
    {transactionQuery.isError && (
      <div className="space-y-2">
        <Typography as="p" variant="body-md" role="alert">Could not load transactions.</Typography>
        <Button variant="outline" onClick={() => void transactionQuery.refetch()} disabled={transactionQuery.isFetching}>Try again</Button>
      </div>
    )}
    {transactionQuery.data && <>
      <DailySummary transactions={transactionQuery.data} />
      <SpacerY space={4} />
      <ListTransaction
        key={`${sessionVersion}-${activeDate}`}
        transactions={transactionQuery.data}
        accountOptions={accountOptions}
        sessionVersion={sessionVersion}
        revealedTransactionId={revealedTransaction?.sessionVersion === sessionVersion ? revealedTransaction.id : undefined}
        onPageChange={() => setRevealedTransaction(undefined)}
        onDeleted={(date, id) => { void handleDeleted(date, id); }}
        onUpdated={(id, previousDate, date) => { void handleUpdated(id, previousDate, date); }}
      />
    </>}
  </>;
}
