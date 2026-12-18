import type { AxiosRequestConfig } from "axios";
import { privateApi } from "@/lib/axios";

export type UpdateTransactionInput = {
  name?: string;
  description?: string | null;
  date?: string;
  categoryId?: string | null;
  accountId?: string;
  sourceAccountId?: string;
  destinationAccountId?: string;
  amount?: string;
  exchangeRate?: string;
};

export async function updateTransaction(id: string, input: UpdateTransactionInput, sessionVersion: number): Promise<void> {
  const config: AxiosRequestConfig & { sessionVersion: number } = { sessionVersion };
  const { status } = await privateApi.patch<void>(`/transactions/${id}`, input, config);
  if (status !== 204) throw new Error("Unexpected update response from the server.");
}
