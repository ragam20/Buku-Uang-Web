export type OtpChallenge = {
  id: string
  email: string
  expiresAt: number
}

export type OtpVerificationResult = "verified" | "invalid" | "expired"

const demoOtpCode = import.meta.env.DEV ? "000000" : undefined

export async function requestRegistrationOtp(email: string): Promise<OtpChallenge> {
  if (!demoOtpCode) throw new Error("Sign-up is currently unavailable")

  return { id: crypto.randomUUID(), email, expiresAt: Date.now() + 50_000 }
}

export async function verifyRegistrationOtp(challenge: OtpChallenge, code: string): Promise<OtpVerificationResult> {
  if (!demoOtpCode) throw new Error("Email verification is currently unavailable")
  if (Date.now() >= challenge.expiresAt) return "expired"

  return code === demoOtpCode ? "verified" : "invalid"
}
