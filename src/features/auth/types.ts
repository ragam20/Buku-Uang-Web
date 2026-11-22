import type { OtpChallenge } from "@/features/auth/api/registration-otp"

export type RegistrationOtpState = {
  username: string
  challenge: OtpChallenge
}

export type SignupOnboardingState = {
  username: string
  verifiedEmail?: string
}
