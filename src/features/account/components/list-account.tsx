import { Typography } from "@/components/ui/typography";
import { Line } from "@/components/line"
import { PaginationControls } from "@/components/pagination-controls"
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { AccountRecord } from "@/types/entity"
import { EditAccount } from "./edit-account"
import { RemoveAccount } from "./remove-account"
import { EllipsisVertical } from "lucide-react"
import { useState } from "react"
import { SortBy } from "@/components/sort-by";
import { FilterBox } from "@/components/filter-box";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { accountQueryKey, getListAccounts } from "../api/list-accounts";
import { useAuthStore } from "@/lib/stores/auth.store";
import { AddAccount } from "./add-account";
import { accountErrorMessage } from "@/features/account/api/account-error";
import { budgetQueryKey } from "@/features/budget/api/list-budgets";

const pageSize = 10;
const sortOptions = [
  { label: "Name: A-Z", value: "asc" },
  { label: "Name: Z-A", value: "desc" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

export const ListAccount = () => {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  const [page, setPage] = useState(1);
  const [editingAccount, setEditingAccount] = useState<AccountRecord | null>(null);
  const [removingAccount, setRemovingAccount] = useState<AccountRecord | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOption>("asc");
  const [filters, setFilters] = useState<{ search?: string }>({});
  const [currentPage, setCurrentPage] = useState(1);

  const listParams = { page: currentPage, limit: pageSize, sortOrder, ...filters };
  const queryClient = useQueryClient();
  const queryKey = accountQueryKey(sessionVersion);
  const query = useQuery({
    queryKey: [...queryKey, page, listParams],
    queryFn: ({ signal }) => getListAccounts(listParams, signal),
    networkMode: "always",
  });

  const accounts = query.data?.accounts ?? [];
  const isFiltered = Boolean(filters.search);
  const totalPages = query.data?.pagination.totalPages ?? 0;
  const lastPage = Math.max(1, totalPages);
  const isPageOutOfRange = !!query.data && currentPage > lastPage;
  if (isPageOutOfRange && !query.isFetching) setCurrentPage(lastPage);

  if (query.data && !query.isFetching) {
    const lastPage = Math.max(1, query.data.pagination.totalPages);
    if (page > lastPage) setPage(lastPage);
  }

  const refreshAccounts = () => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
    void queryClient.cancelQueries({ queryKey }).then(() => queryClient.invalidateQueries({ queryKey }));
  };

  const handleAccountSaved = (balanceChanged: boolean) => {
    refreshAccounts();
    if (!balanceChanged || useAuthStore.getState().sessionVersion !== sessionVersion) return;

    const affectedKeys = [["transactions", sessionVersion], ["ledger-entries", sessionVersion]] as const;
    for (const affectedKey of affectedKeys) {
      void queryClient.cancelQueries({ queryKey: affectedKey }).then(() => {
        if (useAuthStore.getState().sessionVersion === sessionVersion) {
          return queryClient.invalidateQueries({ queryKey: affectedKey });
        }
      });
    }
  };

  const applyFilters = (query: string) => {
    const search = query.trim() || undefined;
    setFilters({ search });
  };

  const resetFilters = () => {
    setFilters({});
  };

  const changeSort = (v: SortOption) => {
    setSortOrder(v);
    setCurrentPage(1);
  };

  return <>
    <PageHeader title="Account" description="Track balances across your accounts." actions={
      <AddAccount onCreated={() => { setPage(1); refreshAccounts(); }} />
    } />
    <div className="data-panel px-4">
      <div>
        <div className="flex flex-col gap-3 py-4 @xl:flex-row @xl:items-center @xl:justify-between">
          <Typography as="h2" variant="heading-sm">Account list</Typography>

          <div className="flex min-w-0 items-center gap-3">
            <SortBy options={sortOptions} value={sortOrder} onChange={changeSort} />
            <FilterBox triggerClassName="w-12 px-0 @xl:w-28" active={isFiltered} onApply={applyFilters} onReset={resetFilters} />
          </div>
        </div>

        {query.isPending && <Typography as="p" variant="body-md" role="status">Loading accounts…</Typography>}
        {query.isError && (
          <div className="flex flex-wrap items-center gap-3 pb-4">
            <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
              {accountErrorMessage(query.error, "Could not load accounts.")}
            </Typography>
            <Button variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>Try again</Button>
          </div>
        )}

        {accounts.map((account) => (
          <div key={account.id}>
            <Line />
            <Item account={account} onEdit={setEditingAccount} onRemove={setRemovingAccount} />
          </div>
        ))}
        {query.isSuccess && !isPageOutOfRange && accounts.length === 0 && (
          <Typography as="p" variant="label-lg" className="border-t border-ink/20 py-8 text-center">
            {isFiltered ? "No accounts match your filters" : "No accounts yet."}
          </Typography>
        )}
      </div>
    </div>

    <PaginationControls
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />

    {editingAccount && (
      <EditAccount
        key={editingAccount.id}
        account={editingAccount}
        onClose={() => setEditingAccount(null)}
        onSaved={handleAccountSaved}
      />
    )}
    {removingAccount && (
      <RemoveAccount
        account={removingAccount}
        onClose={() => setRemovingAccount(null)}
        onRemoved={() => {
          refreshAccounts();
          if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
          const budgetKey = budgetQueryKey(sessionVersion);
          void queryClient.cancelQueries({ queryKey: budgetKey }).then(() => queryClient.invalidateQueries({ queryKey: budgetKey }));
        }}
      />
    )}
  </>
}

interface ItemProps {
  account: AccountRecord;
  onRemove: (account: AccountRecord) => void;
  onEdit: (account: AccountRecord) => void;
}
const Item = ({ account, onRemove, onEdit }: ItemProps) => {
  const formattedBalance = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: account.currency.decimalPlaces,
    maximumFractionDigits: Math.max(account.currency.decimalPlaces, 4),
  }).format(account.balance as Intl.StringNumericLiteral);

  return <div className="flex items-center gap-2 py-3">
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
      <div className="min-w-0 flex-1 basis-24 wrap-anywhere">
        <Typography variant="title-md">{account.name}</Typography>
        <Typography variant="body-sm" className="text-muted-foreground">{account.currency.name}</Typography>
      </div>
      <Typography as="p" variant="numeric-sm" className="ml-auto max-w-full">{account.currency.symbol}{formattedBalance}</Typography>
    </div>

    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${account.name}`}
        render={<Button variant="ghost" size="icon-sm" />}
      >
        <EllipsisVertical className="size-5" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" side="bottom" sideOffset={4}>
        <DropdownMenuItem onClick={() => onEdit(account)}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onRemove(account)}>
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
}

