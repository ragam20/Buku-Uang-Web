import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { ListAccount } from "@/features/account/components/list-account";

export default function AccountPage() {
  return <div>
    <Head title="Account" />
    <main className="mt-2">
      <Typography as="h1" variant="heading-lg">Account</Typography>
      <Typography as="p" variant="body-md">Add your account to track your expense</Typography>
      <SpacerY />
      <ListAccount />
    </main>
  </div>
}
