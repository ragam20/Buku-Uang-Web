import { useSyncExternalStore } from "react";
import { Head } from "@/components/seo/head";
import { ShowUser } from "@/features/user/components/show-user";
import { saveSessionProfilePhoto } from "@/features/user/data/save-session-profile-photo";
import { loadDummyProfile, saveDummyProfile, subscribeToDummyProfile } from "@/types/dummy";

export default function ProfilePage() {
  const profile = useSyncExternalStore(subscribeToDummyProfile, loadDummyProfile, () => null);

  if (!profile) return null;

  return (
    <div>
      <Head title="Profile" />
      <section className="mx-auto w-full max-w-3xl space-y-6 py-6 sm:py-10">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Profile</h1>
        <ShowUser
          profile={profile}
          onSave={(names) => saveDummyProfile({ ...profile, ...names })}
          onSavePhoto={saveSessionProfilePhoto}
        />
      </section>
    </div>
  );
}
