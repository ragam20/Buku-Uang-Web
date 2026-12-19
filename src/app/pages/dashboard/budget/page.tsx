import { PageHeader } from "@/components/page-header";
import { Head } from "@/components/seo/head";
import { AddBudget } from "@/features/budget/components/add-budget";
import { BudgetSummary } from "@/features/budget/components/budget-summary";
import { ListBudget } from "@/features/budget/components/list-budget";
import { useExpenseCategoryOptions } from "@/hooks/use-expense-category-options";
import { useAuthStore } from "@/lib/stores/auth.store";

export default function BudgetPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const categories = useExpenseCategoryOptions(sessionVersion);

  return <div className="flex min-w-0 flex-col gap-6 @4xl:gap-8">
    <Head title="Budgets" />
    <PageHeader title="Budgets" actions={<AddBudget key={sessionVersion} sessionVersion={sessionVersion} categories={categories} />} />
    <BudgetSummary sessionVersion={sessionVersion} timezone={timezone} />
    <ListBudget sessionVersion={sessionVersion} timezone={timezone} categories={categories} />
  </div>;
}
