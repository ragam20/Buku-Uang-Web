import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { Head } from "@/components/seo/head";
import { InitialProfile } from "@/features/user/components/initial-profile";

export default function InitialProfilePage() {
  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Profile" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
      <InitialProfile />
    </main>
    <AppFooter className="mt-10" />
  </div>
}
