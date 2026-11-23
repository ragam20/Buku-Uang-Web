import { authSessionSchema, type ApiResponse, type AuthSession } from "@/types/response"

export async function loginByUsername(request: { identifier: string; password: string }): Promise<AuthSession> {
  const { publicApi } = await import("@/lib/axios")
  const { data } = await publicApi.post<ApiResponse<AuthSession>>("/auth/login/username", request)

  if (!data?.success) {
    throw new Error("Login returned an invalid response")
  }

  return authSessionSchema.parse(data.data)
}
