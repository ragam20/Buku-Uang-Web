import * as z from "zod"

import { authSessionSchema, type ApiResponse, type AuthSession } from "@/types/response"

const encoder = new TextEncoder()

export const registerRequestSchema = z.object({
  username: z.string().trim().min(5, "Username must be at least 5 characters").max(100, "Username must be at most 100 characters"),
  password: z.string().min(6, "Password must be at least 6 characters")
    .refine((password) => encoder.encode(password).length <= 72, "Password must be at most 72 bytes"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export type RegisterRequest = z.output<typeof registerRequestSchema>

export async function register(request: RegisterRequest): Promise<AuthSession> {
  const { publicApi } = await import("@/lib/axios")
  const { data } = await publicApi.post<ApiResponse<AuthSession>>("/auth/register", request)

  if (!data?.success) {
    throw new Error("Registration returned an invalid response")
  }

  return authSessionSchema.parse(data.data)
}
