import axios, { AxiosError, CanceledError, type InternalAxiosRequestConfig } from "axios"
import { env } from "../config/env"
import { ApiErrorResponse, type ErrorInfo } from "../types/api-response"
import type { User } from "../types/entity"
import { accessTokenSchema, type AccessTokenResponse } from "../types/response"
import { queryClient, userQueryKey } from "./react-query"
import { useAuthStore } from "./stores/auth.store"

const axiosBaseConfig = {
  baseURL: env.BASE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
}

export const publicApi = axios.create(axiosBaseConfig)
export const privateApi = axios.create(axiosBaseConfig)

type ApiErrorBody = Partial<Pick<ApiErrorResponse, "status" | "error" | "timestamp">> & {
  success?: boolean
  errorInfo?: ErrorInfo
}

type AuthRequest = InternalAxiosRequestConfig & {
  sessionVersion?: number
  retried?: boolean
}

function toErrorResponse(err: AxiosError<ApiErrorBody>): Error {
  if (axios.isCancel(err)) return err

  const response = err.response?.data
  const success = response?.success ?? response?.status ?? false
  const timestamp = response?.timestamp ?? new Date().toISOString()
  const error = err.response
    ? response?.errorInfo ?? response?.error ?? null
    : { message: "Network error", code: "NETWORK_ERROR" }

  return new ApiErrorResponse(success, error, timestamp, err.response?.status)
}

publicApi.interceptors.response.use(undefined, (err: AxiosError<ApiErrorBody>) => {
  throw toErrorResponse(err)
})

let refreshPromise: Promise<void> | null = null
let revokePromise: Promise<void> | null = null

/**
 * Waits for a token refresh already running in this tab, if there is one.
 * A refresh failure is ignored here so the caller can still continue, such as
 * trying to revoke the session during logout.
 *
 * @example
 * await waitForRefresh()
 * await publicApi.post("/auth/revoke")
 */
export async function waitForRefresh() {
  await refreshPromise?.catch(() => undefined)
}

export function withAuthCookieLock<T>(request: () => Promise<T>) {
  // The rotating refresh cookie is shared by tabs on the same origin.
  return navigator.locks?.request("buku-uang:auth-cookie", request) ?? request()
}

function getTokenSubject(token: string | null): string | undefined {
  if (!token) return

  try {
    const payload = token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/")
    const { sub } = JSON.parse(atob(payload))
    return typeof sub === "string" ? sub : undefined
  } catch {
    return undefined
  }
}

function clearSession() {
  useAuthStore.getState().clearAccessToken()
  queryClient.setQueryData(userQueryKey, null)
}

function refreshAccessToken(sessionVersion: number) {
  const profile = queryClient.getQueryData<User | null>(userQueryKey)
  const userId = profile?.id ?? getTokenSubject(useAuthStore.getState().accessToken)

  refreshPromise ??= withAuthCookieLock(() => publicApi.post<AccessTokenResponse>("/auth/refresh"))
    .then(({ data }) => {
      if (!data?.success) throw new Error("Refresh returned an invalid response")

      const { accessToken } = accessTokenSchema.parse(data.data)
      // Another tab may have signed in as a different user.
      if (userId && getTokenSubject(accessToken) !== userId) {
        throw new ApiErrorResponse(false, null, new Date().toISOString(), 401)
      }

      const auth = useAuthStore.getState()
      if (auth.sessionVersion === sessionVersion) auth.setAccessToken(accessToken)
    })
    .catch((error: unknown) => {
      if (error instanceof ApiErrorResponse && error.httpStatus === 401
        && useAuthStore.getState().sessionVersion === sessionVersion && !revokePromise) {
        clearSession()
      }
      throw error
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

export async function ensureAccessToken() {
  const { accessToken, sessionVersion } = useAuthStore.getState()
  if (accessToken) return
  if (revokePromise) throw new CanceledError()

  await refreshAccessToken(sessionVersion)
  if (revokePromise || useAuthStore.getState().sessionVersion !== sessionVersion) {
    throw new CanceledError()
  }
}

export function revokeAuthSession() {
  const { sessionVersion } = useAuthStore.getState()

  revokePromise ??= waitForRefresh()
    .then(async () => {
      try {
        await withAuthCookieLock(() => publicApi.post("/auth/logout"))
      } catch (error) {
        if (!(error instanceof ApiErrorResponse && error.httpStatus === 401)) throw error
      }
      if (useAuthStore.getState().sessionVersion === sessionVersion) {
        await queryClient.cancelQueries({ queryKey: userQueryKey, exact: true })
        if (useAuthStore.getState().sessionVersion === sessionVersion) clearSession()
      }
    })
    .finally(() => {
      revokePromise = null
    })

  return revokePromise
}

privateApi.interceptors.request.use((request: AuthRequest) => {
  const { accessToken, sessionVersion } = useAuthStore.getState()
  if (request.sessionVersion !== undefined && request.sessionVersion !== sessionVersion) {
    throw new CanceledError()
  }

  request.sessionVersion = sessionVersion
  if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`)
  else request.headers.delete("Authorization")
  return request
})

privateApi.interceptors.response.use(undefined, async (err: AxiosError<ApiErrorBody>) => {
  const request: AuthRequest | undefined = err.config
  if (err.response?.status !== 401 || !request) throw toErrorResponse(err)

  const { accessToken, sessionVersion } = useAuthStore.getState()
  if (request.signal?.aborted || request.sessionVersion !== sessionVersion || revokePromise) {
    throw new CanceledError()
  }

  if (request.retried) {
    if (request.headers.get("Authorization") === `Bearer ${accessToken}`) clearSession()
    throw toErrorResponse(err)
  }

  request.retried = true
  if (!accessToken || request.headers.get("Authorization") === `Bearer ${accessToken}`) {
    await refreshAccessToken(sessionVersion)
  }

  return privateApi(request)
})
