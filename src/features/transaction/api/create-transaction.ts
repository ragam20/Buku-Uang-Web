import { privateApi } from "@/lib/axios";
import { createdTransactionSchema, type CreateTransactionResponse } from "@/types/response";

export type CreateTransactionInput = {
  name: string;
  date: string;
  description?: string;
} & (
  | { type: "income" | "expense"; accountId: string; categoryId: string; amount: number; exchangeRate?: string }
  | { type: "transfer"; sourceAccountId: string; destinationAccountId: string; amount: string; exchangeRate?: string }
);

export async function createTransaction(input: CreateTransactionInput) {
  const { data } = await privateApi.post<CreateTransactionResponse>("/transactions", input);
  return createdTransactionSchema.parse(data).data;
}
