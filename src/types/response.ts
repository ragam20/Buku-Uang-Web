import * as z from "zod"

const userSettingsSchema = z.object({
  id: z.string(),
  baseCurrency: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const getMeSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  username: z.string().nullable(),
  email: z.string().nullable(),
  imgUrl: z.string().nullable(),
  emailVerifiedAt: z.string().nullable(),
  onboardingAt: z.iso.datetime().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  settings: z.array(userSettingsSchema),
})

export const accessTokenSchema = z.object({
  accessToken: z.string().min(1),
})

export type CategoryTypesResponse = {
  value: string
  label: string
}

export type ApiResponse<Data> = {
  success: boolean
  data: Data
  timestamp: string
}
