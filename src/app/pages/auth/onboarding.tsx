import { InitialProfile } from "@/features/user/components/initial-profile"
import { ProtectedLayout } from "@/lib/protected-layout"

export default function OnboardingPage() {
  return <ProtectedLayout onboarding>
    {(user) => <InitialProfile key={user.id} user={user} />}
  </ProtectedLayout>
}
