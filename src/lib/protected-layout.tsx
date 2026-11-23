import { useSyncExternalStore, type ReactNode } from "react"
import { Navigate } from "react-router"
import { paths } from "@/config/path"
import { useAuthSession } from "@/features/auth/session"
import { loadDummyProfile, subscribeToDummyProfile } from "@/lib/dummy"

interface ProtectedLayoutProps {
  children: ReactNode
}
export const ProtectedLayout = ({ children }: ProtectedLayoutProps) => {
  const session = useAuthSession()
  const profile = useSyncExternalStore(subscribeToDummyProfile, loadDummyProfile, () => null)

  if (session?.user.onboardingCompletedAt === null) {
    return <Navigate to={paths.auth.onboarding.path} replace />
  }

  if (!session && !(import.meta.env.DEV && profile)) {
    return <Navigate to={paths.auth.login.path} replace />
  }

  return <>
    {children}
  </>
}
