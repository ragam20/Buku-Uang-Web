import { privateApi } from "@/lib/axios";
import { budgetDetailSchema, type BudgetDetailResponse } from "@/types/response";

export async function getBudget(budgetId: string, timezone: string, signal: AbortSignal) {
  const { data } = await privateApi.get<BudgetDetailResponse>(`/budgets/${budgetId}`, {
    params: { timezone },
    signal,
  });
  return budgetDetailSchema.parse(data).data;
}
