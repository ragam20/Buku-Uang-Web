import { Head } from "@/components/seo/head";
import { SpacerY } from "@/components/space";
import { AddBudget } from "@/features/budget/components/add-budget";
import { ListBudget } from "@/features/budget/components/list-budget";

export default function BudgetPage() {
  return <div>
    <Head title="Budget" />
    <main className="mt-2">
      <h1 className="font-bold font-display text-3xl">Budget</h1>
      <p>Plan your spending and stay within your limit</p>

      <SpacerY space={4} />

      <AddBudget />

      <SpacerY space={4} />

      <ListBudget />
    </main>

  </div>
}
