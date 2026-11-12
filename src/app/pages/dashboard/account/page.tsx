import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddAccount } from "@/features/account/components/add-account";
import { ListAccount } from "@/features/account/components/list-account";

export default function AccountPage() {
  return <div>
    <Head title="Account" />
    <main className="mt-2">
      <h1 className="font-bold font-display text-3xl">Account</h1>
      <p>Add your account to track your expense</p>

      <SpacerY />

      <AddAccount />

      <SpacerY />

      <ListAccount />

    </main>
  </div>
}
