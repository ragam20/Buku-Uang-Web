import { privateApi } from "@/lib/axios";
import { transactionPageSchema, type ListedTransaction, type ListTransactionsResponse } from "@/types/response";

export type TransactionFilters = {
  search?: string;
  type?: ListedTransaction["type"];
};

export const transactionQueryKey = (sessionVersion: number, activeDate: string) =>
  ["transactions", sessionVersion, activeDate] as const;

export async function getListTransactions(
  activeDate: string,
  signal: AbortSignal,
  filters?: TransactionFilters,
): Promise<ListedTransaction[]> {
  const transactions: ListedTransaction[] = [];
  let page = 1;
  let totalPages: number;
  do {
    signal.throwIfAborted();
    const { data } = await privateApi.get<ListTransactionsResponse>("/transactions", {
      params: { activeDate, page, limit: 100, sortBy: "asc", ...filters },
      signal,
    });
    const result = transactionPageSchema.parse(data);
    transactions.push(...result.data);
    totalPages = result.meta.pagination.totalPages;
    page++;
  } while (page <= totalPages);
  return transactions;
}
