import { Navigate } from "react-router"

import { paths } from "@/config/path"
import { useAuthSession } from "@/features/auth/session"
import { InitialProfile } from "@/features/user/components/initial-profile"

export default function OnboardingPage() {
  const session = useAuthSession()

  if (!session) {
    return <Navigate to={paths.auth.login.path} replace />
  }

  if (session.user.onboardingCompletedAt !== null) {
    return <Navigate to={paths.app.root.path} replace />
  }

  return <InitialProfile key={session.user.id} session={session} />
}
