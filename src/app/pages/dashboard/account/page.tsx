import { Head } from "@/components/seo/head";
import { ListAccount } from "@/features/account/components/list-account";

export default function AccountPage() {
  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Account" />
    <ListAccount />
  </div>
}
