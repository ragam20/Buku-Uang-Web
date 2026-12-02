import { publicApi, waitForRefresh, withAuthCookieLock } from "@/lib/axios"
import { accessTokenSchema, type AccessTokenResponse } from "@/types/response"

export async function loginByGoogle({ code }: { code: string }) {
  await waitForRefresh()
  const { data } = await withAuthCookieLock(() =>
    publicApi.post<AccessTokenResponse>("/auth/login/google", { code }, {
      headers: { "X-Requested-With": "XMLHttpRequest" },
    }),
  )

  if (!data?.success) throw new Error("Google sign-in returned an invalid response")
  return accessTokenSchema.parse(data.data)
}
