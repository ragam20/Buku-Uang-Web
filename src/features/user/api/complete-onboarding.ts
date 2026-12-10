import * as z from "zod"
import { privateApi } from "@/lib/axios"
import { onboardingResponseSchema, type OnboardingResponse } from "@/types/response"

export const onboardingRequestSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  lastname: z.string().trim().max(40, "Last name must be at most 40 characters")
    .transform((name) => name || undefined),
  currencyCode: z.string().refine((code) => code === "IDR" || code === "USD", "Please choose a currency").optional(),
})

export type OnboardingRequest = z.output<typeof onboardingRequestSchema>

export async function completeOnboarding(request: OnboardingRequest) {
  const { data } = await privateApi.post<OnboardingResponse>("/users/onboarding", request)

  if (!data?.success) throw new Error("Onboarding returned an invalid response")

  const { user, userSettings } = onboardingResponseSchema.parse(data.data)
  if (user.onboardingAt === null) throw new Error("Onboarding is still incomplete")
  return { ...user, settings: userSettings }
}
