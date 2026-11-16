import { useState } from "react";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddAccount } from "@/features/account/components/add-account";
import { ListAccount } from "@/features/account/components/list-account";
import { createDummyAccount, loadDummyAccounts, saveDummyAccounts } from "@/types/dummy";
import type { Account } from "@/types/entity";


export default function AccountPage() {
  const [accounts, setAccounts] = useState<Account[]>(loadDummyAccounts);

  const handleAddAccount = (account: Omit<Account, "id">) => {
    const nextAccounts = [createDummyAccount(account), ...accounts];
    setAccounts(nextAccounts);
    saveDummyAccounts(nextAccounts);
  };

  return <div>
    <Head title="Account" />
    <main className="mt-2">
      <h1 className="font-bold font-display text-3xl">Account</h1>
      <p>Add your account to track your expense</p>

      <SpacerY />

      <AddAccount onAdd={handleAddAccount} />

      <SpacerY />

      <ListAccount accounts={accounts} />

    </main>
  </div>
}
