import type { OtpChallenge } from "@/features/auth/api/demo-otp"

export type OtpRouteState = OtpChallenge & { purpose: "login" }
