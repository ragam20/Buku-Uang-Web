import { privateApi } from "@/lib/axios"
import { ApiErrorResponse } from "@/types/api-response"
import { getMeSchema, type ApiResponse } from "@/types/response"

export async function getMe(signal: AbortSignal) {
  try {
    const { data } = await privateApi.get<ApiResponse<unknown>>("/users/me", { signal })
    if (!data?.success) throw new Error("Could not load your profile")
    return getMeSchema.parse(data.data)
  } catch (error) {
    if (error instanceof ApiErrorResponse && error.httpStatus === 401) return null
    throw error
  }
}
