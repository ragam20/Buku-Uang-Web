import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { ShowUser } from "@/features/user/components/show-user";
import { ProfileSecurity } from "@/features/user/components/profile-security";

export default function ProfilePage() {
  return (
    <div>
      <Head title="Profile" />
      <section className="mx-auto w-full max-w-3xl space-y-6 py-6 sm:py-10">
        <Typography as="h1" variant="heading-lg">Profile</Typography>
        <ShowUser />
        <ProfileSecurity />
      </section>
    </div>
  );
}
