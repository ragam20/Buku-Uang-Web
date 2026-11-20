import { AppFooter } from "@/components/appfooter";
import { AppHeader } from "@/components/appheader";
import { LoadingScreen } from "@/components/loading-screen";
import { Head } from "@/components/seo/head";
import { InitialProfile } from "@/features/user/components/initial-profile";
import { paths } from "@/config/path";
import { saveDummyProfile, type DummyProfile } from "@/types/dummy";
import { useState } from "react";
import { useNavigate } from "react-router";

export default function InitialProfilePage() {
  const navigate = useNavigate();
  const [pendingProfile, setPendingProfile] = useState<DummyProfile | null>(null);

  if (pendingProfile) {
    return <LoadingScreen message="Opening your dashboard…" onComplete={() => {
      saveDummyProfile(pendingProfile);
      void navigate(paths.app.root.path);
    }} />;
  }

  return <div className="flex flex-col min-w-4xs min-h-dvh overflow-x-clip">
    <Head title="Profile" />
    <AppHeader isLanding={false} />

    <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
      <InitialProfile onComplete={setPendingProfile} />
    </main>
    <AppFooter className="mt-10" />
  </div>
}
