import { privateApi } from "@/lib/axios";
import { budgetPageSchema, type ListedBudget, type ListBudgetsResponse } from "@/types/response";

export const budgetQueryKey = (sessionVersion: number) => ["budgets", sessionVersion] as const;

export type BudgetListParams = Partial<Pick<ListedBudget,
  "status" | "financialStatus" | "scope" | "currency" | "startDate" | "endDate"
>> & {
  search?: string;
  categoryId?: string;
  page: number;
  limit: number;
  timezone: string;
};

export async function listBudgets(params: BudgetListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<ListBudgetsResponse>("/budgets", { params, signal });
  const result = budgetPageSchema.parse(data);
  return { budgets: result.data, pagination: result.meta.pagination };
}
