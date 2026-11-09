import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { Head } from "@/components/seo/head";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Login" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
      <LoginForm />
    </main>

    <AppFooter className="mt-10" />

  </div>
}
