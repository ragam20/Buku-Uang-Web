import type { z } from "zod";
import { privateApi } from "@/lib/axios";
import type { UpdateAccountResponse } from "@/types/response";
import type { accountFieldsSchema } from "./account-schemas";

type AccountChanges = Partial<z.infer<typeof accountFieldsSchema>>;

export async function updateAccount(id: string, changes: AccountChanges) {
  const { data } = await privateApi.patch<UpdateAccountResponse>(`/accounts/${id}`, changes);
  if (!data?.success) throw new Error("Could not save the account");
}
