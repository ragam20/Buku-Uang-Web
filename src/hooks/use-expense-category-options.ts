import { useQuery } from "@tanstack/react-query";
import { categoryQueryKey, listExpenseCategoryOptions } from "@/features/category/api/list-categories";

export function useExpenseCategoryOptions(sessionVersion: number, enabled = true) {
  return useQuery({
    queryKey: [...categoryQueryKey(sessionVersion), "expense-options"],
    queryFn: ({ signal }) => listExpenseCategoryOptions(signal),
    networkMode: "always",
    enabled,
  });
}
