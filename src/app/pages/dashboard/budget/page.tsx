import { useQuery } from "@tanstack/react-query";
import { Typography } from "@/components/ui/typography";
import { Head } from "@/components/seo/head";
import { AddBudget } from "@/features/budget/components/add-budget";
import { BudgetSummary } from "@/features/budget/components/budget-summary";
import { ListBudget } from "@/features/budget/components/list-budget";
import { categoryQueryKey, listExpenseCategoryOptions } from "@/features/category/api/list-categories";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function BudgetPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const categories = useQuery({
    queryKey: [...categoryQueryKey(sessionVersion), "expense-options"],
    queryFn: ({ signal }) => listExpenseCategoryOptions(signal),
    networkMode: "always",
  });

  return <div className="mt-2 grid gap-6 pb-8">
    <Head title="Budgets" />
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <Typography as="h1" variant="heading-lg">Budgets</Typography>
        <Typography as="p" variant="body-md">Manage and monitor your spending limits.</Typography>
      </div>
      <AddBudget key={sessionVersion} sessionVersion={sessionVersion} categories={categories} />
    </header>
    <BudgetSummary sessionVersion={sessionVersion} timezone={timezone} />
    <ListBudget sessionVersion={sessionVersion} timezone={timezone} categories={categories} />
  </div>;
}
