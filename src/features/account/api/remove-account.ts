import { privateApi } from "@/lib/axios";
import type { RemoveAccountResponse } from "@/types/response";

export async function removeAccount(id: string) {
  const { data } = await privateApi.delete<RemoveAccountResponse>(`/accounts/${id}`);
  if (!data?.success) throw new Error("Could not remove the account");
}
