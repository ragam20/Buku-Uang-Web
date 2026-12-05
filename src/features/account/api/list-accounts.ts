import { privateApi } from "@/lib/axios";
import { accountPageSchema, type ListAccountsResponse } from "@/types/response";

export const accountQueryKey = (sessionVersion: number) => ["accounts", sessionVersion] as const;

type AccountListParams = {
  page: number;
  limit: number;
  search?: string;
  sortOrder?: "asc" | "desc";
};

export async function getListAccounts(params: AccountListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<ListAccountsResponse>("/accounts", {
    params: { ...params, sortBy: params.sortOrder ? "name" : undefined },
    signal,
  });
  const result = accountPageSchema.parse(data);
  return { accounts: result.data, pagination: result.meta.pagination };
}
