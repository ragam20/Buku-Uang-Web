import { useQuery } from "@tanstack/react-query"
import { getMe } from "@/features/user/api/me"
import { userQueryKey } from "@/lib/react-query"

export function useUser() {
  return useQuery({
    queryKey: userQueryKey,
    queryFn: ({ signal }) => getMe(signal),
    networkMode: "always",
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
