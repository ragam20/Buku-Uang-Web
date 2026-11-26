import type { ReactNode } from "react"
import { Navigate } from "react-router"
import { Button } from "@/components/ui/button"
import { LoadingScreen } from "@/components/loading-screen"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { useUser } from "@/hooks/use-user"
import type { User } from "@/types/entity"

type ProtectedLayoutProps = {
  children: ReactNode | ((user: User) => ReactNode)
  onboarding?: boolean
}

export const ProtectedLayout = ({ children, onboarding = false }: ProtectedLayoutProps) => {
  const { data: user, isError, isFetching, isPending, refetch } = useUser()

  if (isPending || (isFetching && !user)) {
    return <LoadingScreen />
  }

  if (isError && !user) {
    return <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <Typography variant="body-lg" role="alert">Could not load your session.</Typography>
      <Button onClick={() => void refetch()}>Try again</Button>
    </main>
  }

  if (!user) return <Navigate to={paths.auth.login.path} replace />
  if (!onboarding && user.onboardingAt === null) return <Navigate to={paths.auth.onboarding.path} replace />
  if (onboarding && user.onboardingAt !== null) return <Navigate to={paths.app.root.path} replace />

  return <>{typeof children === "function" ? children(user) : children}</>
}
