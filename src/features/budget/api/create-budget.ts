import { privateApi } from "@/lib/axios";
import { createdBudgetSchema, type CreateBudgetResponse } from "@/types/response";
import type { CreateBudgetInput } from "../schemas/create-budget";

export async function createBudget(input: CreateBudgetInput) {
  const { data } = await privateApi.post<CreateBudgetResponse>("/budgets", input);
  return createdBudgetSchema.parse(data).data;
}
