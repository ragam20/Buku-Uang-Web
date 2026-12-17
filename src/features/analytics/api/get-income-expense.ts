import { privateApi } from "@/lib/axios";
import { incomeExpenseResponseSchema } from "@/types/response";
import type { DateRange } from "../report";

export async function getIncomeExpense(params: DateRange, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/analytics/income-expense", { params, signal });
  return incomeExpenseResponseSchema.parse(data).data;
}
