import { privateApi } from "@/lib/axios";
import { accountPageSchema, type ListAccountsResponse } from "@/types/response";

const accountPageSize = 5;
export const accountQueryKey = (sessionVersion: number) => ["accounts", sessionVersion] as const;

export async function listAccounts(page: number, signal: AbortSignal) {
  const { data } = await privateApi.get<ListAccountsResponse>("/accounts", {
    params: { page, limit: accountPageSize },
    signal,
  });
  const result = accountPageSchema.parse(data);
  return { accounts: result.data, pagination: result.meta.pagination };
}
