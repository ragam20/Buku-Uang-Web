import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { LoadingScreen } from "@/components/loading-screen";
import { Head } from "@/components/seo/head";
import { LoginForm } from "@/features/auth/components/login-form";
import { useState } from "react";
import { useLocation, useNavigationType } from "react-router";

export default function LoginPage() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [loggingOut, setLoggingOut] = useState(() => navigationType === "REPLACE" && location.state?.loggedOut === true);

  if (loggingOut) return <LoadingScreen message="Logging out…" onComplete={() => setLoggingOut(false)} />;

  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Login" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-6 w-full min-w-0 max-w-lg flex-1 px-4 md:mt-12 md:px-6">
      <LoginForm />
    </main>

    <AppFooter className="mt-10" />

  </div>
}
