import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddAccount } from "@/features/account/components/add-account";
import { ListAccount } from "@/features/account/components/list-account";
import { accountErrorMessage } from "@/features/account/api/account-error";
import { accountQueryKey, listAccounts } from "@/features/account/api/list-accounts";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function AccountPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <div>
    <Head title="Account" />
    <main className="mt-2">
      <Typography as="h1" variant="heading-lg">Account</Typography>
      <Typography as="p" variant="body-md">Add your account to track your expense</Typography>

      <SpacerY />

      <AccountManagement key={sessionVersion} sessionVersion={sessionVersion} />

    </main>
  </div>
}

function AccountManagement({ sessionVersion }: { sessionVersion: number }) {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const queryKey = accountQueryKey(sessionVersion);
  const query = useQuery({
    queryKey: [...queryKey, page],
    queryFn: ({ signal }) => listAccounts(page, signal),
    networkMode: "always",
  });

  if (query.data && !query.isFetching) {
    const lastPage = Math.max(1, query.data.pagination.totalPages);
    if (page > lastPage) setPage(lastPage);
  }

  const refreshAccounts = () => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
    void queryClient.cancelQueries({ queryKey }).then(() => queryClient.invalidateQueries({ queryKey }));
  };

  return <>
    <AddAccount onCreated={() => { setPage(1); refreshAccounts(); }} />
    <SpacerY space={4} />
    {query.isPending && <Typography as="p" variant="body-md" role="status">Loading accounts…</Typography>}
    {query.isError && (
      <div className="flex flex-wrap items-center gap-3">
        <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
          {accountErrorMessage(query.error, "Could not load accounts.")}
        </Typography>
        <Button variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>Try again</Button>
      </div>
    )}
    {query.data && (
      <ListAccount
        accounts={query.data.accounts}
        currentPage={page}
        totalPages={query.data.pagination.totalPages}
        onPageChange={setPage}
        onChanged={refreshAccounts}
      />
    )}
  </>;
}
