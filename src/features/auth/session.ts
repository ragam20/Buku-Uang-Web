import { useSyncExternalStore } from "react"

import { clearDummyProfile, saveDummyProfile } from "@/lib/dummy"
import { authSessionSchema, type AuthSession } from "@/types/response"

const storageKey = "buku-uang:auth-session"
const listeners = new Set<() => void>()
let expiryTimer: number | undefined
let session = restoreSession()

function withExpiry(auth: AuthSession) {
  const payload = auth.accessToken.split(".")[1]
  const { exp } = JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/")))
  const expiresAt = typeof exp === "number" ? exp * 1000 : NaN
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new Error("Session has expired")
  }
  return { ...auth, expiresAt }
}

function restoreSession() {
  try {
    const stored = window.sessionStorage.getItem(storageKey)
    return stored ? withExpiry(authSessionSchema.parse(JSON.parse(stored))) : null
  } catch {
    return null
  }
}

function updateDashboardProfile(auth: AuthSession) {
  const { user } = auth
  if (user.onboardingCompletedAt === null || !user.firstName || !user.baseCurrency) {
    clearDummyProfile()
    return
  }

  saveDummyProfile({
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    email: user.email,
    imgUrl: user.imgUrl,
    isEmailVerified: Boolean(user.emailVerifiedAt),
    currency: user.baseCurrency,
  })
}

function scheduleExpiry(expiresAt: number) {
  window.clearTimeout(expiryTimer)
  const delay = Math.max(0, Math.min(expiresAt - Date.now(), 2_147_483_647))
  expiryTimer = window.setTimeout(() => {
    if (expiresAt <= Date.now()) {
      clearAuthSession()
    } else {
      scheduleExpiry(expiresAt)
    }
  }, delay)
}

if (session) {
  updateDashboardProfile(session)
  scheduleExpiry(session.expiresAt)
}

export function saveAuthSession(auth: AuthSession) {
  session = withExpiry(auth)
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(auth))
  } catch {
    // The in-memory session still works when browser storage is unavailable.
  }
  scheduleExpiry(session.expiresAt)
  updateDashboardProfile(session)
  listeners.forEach((listener) => listener())
}

export function clearAuthSession() {
  session = null
  window.clearTimeout(expiryTimer)
  try {
    window.sessionStorage.removeItem(storageKey)
  } catch {
    // The in-memory session is already cleared.
  }
  clearDummyProfile()
  listeners.forEach((listener) => listener())
}

export function getAuthSession() {
  return session
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAuthSession() {
  return useSyncExternalStore(subscribe, getAuthSession, () => null)
}
