import { Typography } from "@/components/ui/typography";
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
        <Typography as="h1" variant="heading-lg">Profile</Typography>
        <ShowUser
          profile={profile}
          onSave={(names) => saveDummyProfile({ ...profile, ...names })}
          onSavePhoto={saveSessionProfilePhoto}
        />
      </section>
    </div>
  );
}
