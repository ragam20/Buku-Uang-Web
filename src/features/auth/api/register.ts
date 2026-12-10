import * as z from "zod"

import { publicApi, waitForRefresh, withAuthCookieLock } from "@/lib/axios"
import { accessTokenSchema, type AccessTokenResponse } from "@/types/response"

const encoder = new TextEncoder()

export const registerRequestSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  username: z.string().trim().min(5, "Username must be at least 5 characters").max(100, "Username must be at most 100 characters"),
  password: z.string().min(6, "Password must be at least 6 characters")
    .refine((password) => encoder.encode(password).length <= 72, "Password must be at most 72 bytes"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export type RegisterRequest = z.output<typeof registerRequestSchema>

export async function register(request: RegisterRequest) {
  await waitForRefresh()
  const { data } = await withAuthCookieLock(() =>
    publicApi.post<AccessTokenResponse>("/auth/register", request),
  )

  if (!data?.success) {
    throw new Error("Registration returned an invalid response")
  }

  return accessTokenSchema.parse(data.data)
}
