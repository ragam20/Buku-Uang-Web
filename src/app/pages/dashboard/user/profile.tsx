import { useSyncExternalStore } from "react";
import { Head } from "@/components/seo/head";
import { ShowUser } from "@/features/user/components/show-user";
import { loadDummyProfile, saveDummyProfile, subscribeToDummyProfile } from "@/types/dummy";

export default function ProfilePage() {
  const profile = useSyncExternalStore(subscribeToDummyProfile, loadDummyProfile, () => null);

  if (!profile) return null;

  return (
    <div>
      <Head title="Profile" />
      <section className="flex min-h-[60vh] items-center justify-center py-6">
        <ShowUser
          profile={profile}
          onSave={(names) => saveDummyProfile({ ...profile, ...names })}
        />
      </section>
    </div>
  );
}
