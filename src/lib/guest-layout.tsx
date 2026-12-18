import { Navigate, Outlet } from "react-router"
import { LoadingScreen } from "@/components/loading-screen"
import { paths } from "@/config/path"
import { useUser } from "@/hooks/use-user"

export const GuestLayout = () => {
  const { data: user, isPending, isFetching } = useUser()

  if (isPending || (isFetching && !user)) return <LoadingScreen />
  if (!user) return <Outlet />

  const destination = user.onboardingAt === null ? paths.auth.onboarding.path : paths.app.root.path
  return <Navigate to={destination} replace />
}
