import * as z from "zod";
import { supportedCurrencies } from "@/config/currencies";
import { privateApi } from "@/lib/axios";
import type { ApiResponse } from "@/types/response";
import { accountFieldsSchema } from "./account-schemas";

export const createAccountSchema = accountFieldsSchema.extend({
  balance: accountFieldsSchema.shape.balance.refine((value) => !value.startsWith("-"), "Opening balance must be zero or greater"),
  currencyCode: z.string().refine((code) => supportedCurrencies.some((currency) => currency.code === code), "Choose a currency"),
});

export async function createAccount(request: z.infer<typeof createAccountSchema>) {
  const { data } = await privateApi.post<ApiResponse<unknown>>("/accounts", request);
  if (!data?.success) throw new Error("Could not create the account");
}
