import type { OtpChallenge } from "@/features/auth/api/demo-otp"

export type OtpRouteState = OtpChallenge & (
  | { purpose: "login" }
  | { purpose: "registration"; username: string }
)

export type SignupOnboardingState = {
  username: string
  verifiedEmail?: string
}
