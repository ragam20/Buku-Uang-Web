import { AppFooter } from "@/components/appfooter"
import { AppHeader } from "@/components/appheader"
import { Head } from "@/components/seo/head"
import { RegisterForm } from "@/features/auth/components/register-form"

export default function Register() {
  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-clip">
      <Head title="Create Account" />
      <AppHeader isLanding={false} />
      <main className="mx-auto mt-6 w-full min-w-0 max-w-lg flex-1 px-4 md:mt-12 md:px-6">
        <RegisterForm />
      </main>
      <AppFooter className="mt-10" />
    </div>
  )
}
