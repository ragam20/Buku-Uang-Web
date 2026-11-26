import * as z from "zod"
import { env } from "@/config/env"
import { privateApi } from "@/lib/axios"
import { getMeSchema, type ApiResponse } from "@/types/response"

export const onboardingRequestSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  lastname: z.string().trim().min(1, "Enter your last name").max(40, "Last name must be at most 40 characters"),
  currencyCode: z.string().refine((code) => code === "IDR" || code === "USD", "Please choose a currency"),
})

const onboardingResponseSchema = z.object({
  user: getMeSchema.omit({ settings: true }),
  userSettings: getMeSchema.shape.settings,
})

export type OnboardingRequest = z.output<typeof onboardingRequestSchema>

export async function completeOnboarding(request: OnboardingRequest) {
  const apiOrigin = new URL(env.BASE_API_URL, window.location.href).origin
  const { data } = await privateApi.post<ApiResponse<unknown>>("/users/onboarding", request, { baseURL: apiOrigin })

  if (!data?.success) throw new Error("Onboarding returned an invalid response")

  const { user, userSettings } = onboardingResponseSchema.parse(data.data)
  if (user.onboardingAt === null) throw new Error("Onboarding is still incomplete")
  return { ...user, settings: userSettings }
}
