import * as z from "zod";
import { supportedCurrencies } from "@/config/currencies";
import { privateApi } from "@/lib/axios";
import type { CreateAccountResponse } from "@/types/response";
import { accountFieldsSchema } from "./account-schemas";

export const createAccountSchema = accountFieldsSchema.extend({
  balance: accountFieldsSchema.shape.balance.refine((value) => !value.startsWith("-"), "Opening balance must be zero or greater"),
  currencyCode: z.string().refine((code) => supportedCurrencies.some((currency) => currency.code === code), "Choose a currency"),
}).refine(({ balance, currencyCode }) => {
  const currency = supportedCurrencies.find(({ code }) => code === currencyCode);
  const [, fraction = ""] = balance.split(".");
  return !currency || fraction.length <= currency.decimalPlaces;
}, {
  path: ["balance"],
  message: "Opening balance has too many decimal places for the selected currency",
});

export async function createAccount(request: z.infer<typeof createAccountSchema>) {
  const { data } = await privateApi.post<CreateAccountResponse>("/accounts", request);
  if (!data?.success) throw new Error("Could not create the account");
}
