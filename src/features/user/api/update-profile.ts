import { privateApi } from "@/lib/axios"
import { updateProfileResponseSchema, type UpdateProfileResponse } from "@/types/response"

export async function updateProfile(changes: Partial<UpdateProfileResponse["data"]>) {
  const { data } = await privateApi.patch<UpdateProfileResponse>("/users/me", changes)
  if (!data?.success) throw new Error("Could not save your profile")
  return updateProfileResponseSchema.parse(data.data)
}
