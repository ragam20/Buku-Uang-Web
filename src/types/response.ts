import * as z from "zod"

export const authUserSchema = z.object({
  id: z.string(),
  username: z.string().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  email: z.string().nullable(),
  imgUrl: z.string().nullable(),
  emailVerifiedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  onboardingCompletedAt: z.iso.datetime().nullable(),
  baseCurrency: z.object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
    symbol: z.string(),
    decimalPlaces: z.number(),
  }).nullable(),
}).refine((user) => user.onboardingCompletedAt === null || !!(user.firstName && user.baseCurrency))

export const authSessionSchema = z.object({
  user: authUserSchema,
  accessToken: z.string().min(1),
})

export type AuthSession = z.infer<typeof authSessionSchema>

export type ApiResponse<Data> = {
  success: boolean
  data: Data
  timestamp: string
}
