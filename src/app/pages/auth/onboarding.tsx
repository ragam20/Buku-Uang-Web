import { Navigate, useLocation } from "react-router"

import { paths } from "@/config/path"
import type { SignupOnboardingState } from "@/features/auth/types"
import { InitialProfile } from "@/features/user/components/initial-profile"

export default function OnboardingPage() {
  const signup: SignupOnboardingState | null = useLocation().state

  if (!import.meta.env.DEV || !signup?.username) {
    return <Navigate to={paths.auth.register.path} replace />
  }

  return <InitialProfile signup={signup} />
}
