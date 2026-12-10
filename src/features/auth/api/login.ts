import { publicApi, waitForRefresh, withAuthCookieLock } from "@/lib/axios"
import { ApiErrorResponse } from "@/types/api-response"
import { accessTokenSchema, type AccessTokenResponse } from "@/types/response"
import { getLoginIdentifierType } from "@/lib/utils"

export async function login(request: { identifier: string; password: string }) {
  await waitForRefresh()
  const identifierType = getLoginIdentifierType(request.identifier)
  const { data } = await withAuthCookieLock(async () => {
    try {
      return await publicApi.post<AccessTokenResponse>(`/auth/login/${identifierType}`, request)
    } catch (error) {
      if (identifierType === "email" && error instanceof ApiErrorResponse && error.httpStatus === 401) {
        return publicApi.post<AccessTokenResponse>("/auth/login/username", request)
      }
      throw error
    }
  })

  if (!data?.success) throw new Error("Login returned an invalid response")
  return accessTokenSchema.parse(data.data)
}
