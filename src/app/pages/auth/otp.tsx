import { Link, Navigate, useLocation, useNavigate } from "react-router"

import { AppFooter } from "@/components/appfooter"
import { AppHeader } from "@/components/appheader"
import { Head } from "@/components/seo/head"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Typography } from "@/components/ui/typography"
import { paths } from "@/config/path"
import { verifyRegistrationOtp } from "@/features/auth/api/registration-otp"
import { OtpVerificationForm } from "@/features/auth/components/otp-verification-form"
import type { RegistrationOtpState, SignupOnboardingState } from "@/features/auth/types"

export default function OtpPage() {
  const registration: RegistrationOtpState | null = useLocation().state
  const challenge = registration?.challenge
  const navigate = useNavigate()

  if (!registration?.username || !challenge?.id || !challenge.email || !Number.isFinite(challenge.expiresAt)) {
    return <Navigate to={paths.auth.register.path} replace />
  }

  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-clip">
      <Head title="Verify your email" />
      <AppHeader isLanding={false} />
      <main className="mx-auto mt-10 w-full min-w-0 max-w-md flex-1 px-4">
        <Card>
          <CardHeader>
            <Typography as="h1" variant="heading-lg">Verify your email</Typography>
            <Typography variant="body-md" className="wrap-anywhere">
              Enter the six-digit code for <strong>{challenge.email}</strong>.
            </Typography>
          </CardHeader>
          <CardContent>
            <OtpVerificationForm
              key={challenge.id}
              expiresAt={challenge.expiresAt}
              onVerify={(code) => verifyRegistrationOtp(challenge, code)}
              onVerified={() => navigate(paths.auth.onboarding.path, {
                replace: true,
                state: { username: registration.username, verifiedEmail: challenge.email } satisfies SignupOnboardingState,
              })}
              expiredAction={
                <Button variant="outline" className="w-full" nativeButton={false} render={<Link to={paths.auth.register.path} replace />}>
                  Back to sign-up
                </Button>
              }
            />
          </CardContent>
        </Card>
      </main>
      <AppFooter className="mt-10" />
    </div>
  )
}
