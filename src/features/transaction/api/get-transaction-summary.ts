import { privateApi } from "@/lib/axios";
import { transactionSummaryResponseSchema } from "@/types/response";

export const transactionSummaryQueryKey = (sessionVersion: number, date: string) =>
  ["transaction-summary", sessionVersion, date] as const;

export async function getTransactionSummary(date: string, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/transactions/summary", { params: { date }, signal });
  return transactionSummaryResponseSchema.parse(data).data;
}
