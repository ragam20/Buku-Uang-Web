import * as z from "zod"

import type { RegisterResponse } from "@/types/response"

const optionalText = z.string().optional().transform((value) => value?.trim() || undefined)
const encoder = new TextEncoder()

export const registerRequestSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(40, "First name must be at most 40 characters"),
  lastname: optionalText.pipe(z.string().max(40, "Last name must be at most 40 characters").optional()),
  username: z.string().trim().min(5, "Username must be at least 5 characters").max(100, "Username must be at most 100 characters"),
  email: optionalText.pipe(z.string().max(255, "Email must be at most 255 characters").pipe(z.email("Enter a valid email address")).optional()),
  emailVerificationToken: z.string().min(1, "emailVerificationToken can't be empty").optional(),
  password: z.string().min(6, "Password must be at least 6 characters")
    .refine((password) => encoder.encode(password).length <= 72, "Password must be at most 72 bytes"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export type RegisterRequest = z.output<typeof registerRequestSchema>

export async function register(request: RegisterRequest): Promise<RegisterResponse["data"]> {
  const { publicApi } = await import("@/lib/axios")
  const { data } = await publicApi.post<RegisterResponse>("/auth/register", request)

  if (!data?.success || !data.data?.user) {
    throw new Error("Registration returned an invalid response")
  }

  return data.data
}
