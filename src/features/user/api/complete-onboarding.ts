import * as z from "zod"

import { authUserSchema, type ApiResponse } from "@/types/response"

export const onboardingRequestSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  lastName: z.string().trim().max(40, "Last name must be at most 40 characters").optional()
    .transform((value) => value || undefined),
  currencyCode: z.string().refine((code) => code === "IDR" || code === "USD", "Please choose a currency"),
})

export type OnboardingRequest = z.output<typeof onboardingRequestSchema>

export async function completeOnboarding(request: OnboardingRequest, accessToken: string) {
  const { publicApi } = await import("@/lib/axios")
  const { data } = await publicApi.put<ApiResponse<z.output<typeof authUserSchema>>>("/users/me/onboarding", request, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!data?.success) {
    throw new Error("Onboarding returned an invalid response")
  }

  const user = authUserSchema.parse(data.data)
  if (user.onboardingCompletedAt === null) {
    throw new Error("Onboarding is still incomplete")
  }

  return user
}
