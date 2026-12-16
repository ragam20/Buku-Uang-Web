import { privateApi } from "@/lib/axios";
import { ApiErrorResponse } from "@/types/api-response";
import { deletedBudgetSchema, type DeleteBudgetResponse } from "@/types/response";

export async function deleteBudget(id: string) {
  try {
    const { data } = await privateApi.delete<DeleteBudgetResponse>(`/budgets/${id}`);
    deletedBudgetSchema.parse(data);
  } catch (error) {
    if (error instanceof ApiErrorResponse && error.httpStatus === 404 && error.message === "Budget not found") return;
    throw error;
  }
}
