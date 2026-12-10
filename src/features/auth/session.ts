import { queryClient, userQueryKey } from "@/lib/react-query"
import { useAuthStore } from "@/lib/stores/auth.store"

export async function startAuthSession(accessToken: string) {
  useAuthStore.getState().startSession(accessToken)
  await queryClient.cancelQueries({ queryKey: userQueryKey, exact: true })
  queryClient.removeQueries({ queryKey: userQueryKey, exact: true })
}

// Older versions stored both the user and access token here.
try {
  window.sessionStorage.removeItem("buku-uang:auth-session")
} catch {
  // The current session does not depend on browser storage.
}
