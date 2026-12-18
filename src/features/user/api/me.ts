import { ensureAccessToken, privateApi } from "@/lib/axios"
import { ApiErrorResponse } from "@/types/api-response"
import { getMeSchema, type GetMeResponse } from "@/types/response"

export async function getMe(signal: AbortSignal) {
  try {
    await ensureAccessToken()
    const { data } = await privateApi.get<GetMeResponse>("/users/me", { signal })
    if (!data?.success) throw new Error("Could not load your profile")
    return getMeSchema.parse(data.data)
  } catch (error) {
    if (error instanceof ApiErrorResponse && error.httpStatus === 401) return null
    throw error
  }
}
