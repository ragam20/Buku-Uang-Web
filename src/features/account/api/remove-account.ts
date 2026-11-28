import { privateApi } from "@/lib/axios";
import type { ApiResponse } from "@/types/response";

export async function removeAccount(id: string) {
  const { data } = await privateApi.delete<ApiResponse<null>>(`/accounts/${id}`);
  if (!data?.success) throw new Error("Could not remove the account");
}
