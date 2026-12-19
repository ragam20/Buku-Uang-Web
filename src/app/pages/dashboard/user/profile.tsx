import { PageHeader } from "@/components/page-header";
import { Head } from "@/components/seo/head";
import { ShowUser } from "@/features/user/components/show-user";
import { ProfileSecurity } from "@/features/user/components/profile-security";

export default function ProfilePage() {
  return <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Profile" />
    <PageHeader title="Profile" />
    <ShowUser />
    <ProfileSecurity />
  </div>;
}
