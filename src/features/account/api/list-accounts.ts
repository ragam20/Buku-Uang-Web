import * as z from "zod";
import { privateApi } from "@/lib/axios";
import { accountSchema } from "./account-schemas";

const accountPageSize = 5;
export const accountQueryKey = (sessionVersion: number) => ["accounts", sessionVersion] as const;

const accountPageSchema = z.object({
  success: z.literal(true),
  data: z.array(accountSchema),
  meta: z.object({ pagination: z.object({
    page: z.int().positive(),
    limit: z.int().positive(),
    total: z.int().nonnegative(),
    totalPages: z.int().nonnegative(),
  }) }),
});

export async function listAccounts(page: number, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/accounts", {
    params: { page, limit: accountPageSize },
    signal,
  });
  const result = accountPageSchema.parse(data);
  return { accounts: result.data, pagination: result.meta.pagination };
}
